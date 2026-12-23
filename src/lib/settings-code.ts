import {
  activeSettingFieldIds,
  neutralSettingValue,
  validateExclusiveCheckboxes,
  validatePreset,
  validateSettingValue,
  validateSettings,
  type Preset,
  type PresetSettings,
} from './preset'

const CODE_FORMAT_VERSION = 2

export interface DecodedSettingsCode {
  presetVersion: string
  settings: PresetSettings
  encodedCount: number
  newFieldIds: string[]
}

class BitWriter {
  private readonly bytes: number[] = []
  private bitOffset = 0

  writeBits(value: number, width: number): void {
    for (let bit = 0; bit < width; bit += 1) {
      if (this.bitOffset % 8 === 0) this.bytes.push(0)
      if ((value & (1 << bit)) !== 0) {
        const index = this.bytes.length - 1
        this.bytes[index] |= 1 << (this.bitOffset % 8)
      }
      this.bitOffset += 1
    }
  }

  align(): void {
    while (this.bitOffset % 8 !== 0) this.writeBits(0, 1)
  }

  writeVarUint(value: number): void {
    this.align()
    let remaining = value
    do {
      const byte = remaining & 0x7f
      remaining = Math.floor(remaining / 128)
      this.writeBits(byte | (remaining > 0 ? 0x80 : 0), 8)
    } while (remaining > 0)
  }

  writeBytes(bytes: Uint8Array): void {
    this.align()
    for (const byte of bytes) this.writeBits(byte, 8)
  }

  finish(): Uint8Array {
    return Uint8Array.from(this.bytes)
  }
}

class BitReader {
  private bitOffset = 0
  private readonly bytes: Uint8Array

  constructor(bytes: Uint8Array) {
    this.bytes = bytes
  }

  readBits(width: number): number {
    let value = 0
    for (let bit = 0; bit < width; bit += 1) {
      const byte = this.bytes[Math.floor(this.bitOffset / 8)]
      if (byte === undefined) throw new Error('Settings code is truncated.')
      if ((byte & (1 << (this.bitOffset % 8))) !== 0) value |= 1 << bit
      this.bitOffset += 1
    }
    return value
  }

  align(): void {
    while (this.bitOffset % 8 !== 0) {
      if (this.readBits(1) !== 0) throw new Error('Settings code has invalid padding.')
    }
  }

  readVarUint(): number {
    this.align()
    let value = 0
    let multiplier = 1
    for (let index = 0; index < 5; index += 1) {
      const byte = this.readBits(8)
      value += (byte & 0x7f) * multiplier
      if ((byte & 0x80) === 0) return value
      multiplier *= 128
    }
    throw new Error('Settings code contains an invalid text length.')
  }

  readBytes(length: number): Uint8Array {
    this.align()
    if (!Number.isSafeInteger(length) || length < 0 || length > 2_000) {
      throw new Error('Settings code text is too long.')
    }
    const bytes = new Uint8Array(length)
    for (let index = 0; index < length; index += 1) {
      bytes[index] = this.readBits(8)
    }
    return bytes
  }

  finish(): void {
    this.align()
    if (this.bitOffset !== this.bytes.length * 8) {
      throw new Error('Settings code contains unexpected trailing data.')
    }
  }
}

function base64UrlEncode(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/g, '')
}

function base64UrlDecode(payload: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]*$/.test(payload) || payload.length % 4 === 1) {
    throw new Error('Settings code payload is invalid.')
  }
  const base64 = payload.replaceAll('-', '+').replaceAll('_', '/') + '='.repeat((4 - payload.length % 4) % 4)
  let binary: string
  try {
    binary = atob(base64)
  } catch {
    throw new Error('Settings code payload is invalid.')
  }
  return Uint8Array.from(binary, (character) => character.charCodeAt(0))
}

function bitsForCardinality(cardinality: number): number {
  return cardinality <= 1 ? 0 : Math.ceil(Math.log2(cardinality))
}

function getField(preset: Preset, fieldId: string) {
  const field = preset.fields.find((item) => item.id === fieldId)
  if (!field) throw new Error(`Unknown settings code field: ${fieldId}`)
  return field
}

export function encodeSettingsCode(
  preset: Preset,
  rawSettings: PresetSettings,
): string {
  validatePreset(preset)
  const settings = validateSettings(preset, rawSettings)
  const writer = new BitWriter()
  writer.writeBits(CODE_FORMAT_VERSION, 8)
  const presetVersion = new TextEncoder().encode(preset.version)
  writer.writeVarUint(presetVersion.byteLength)
  writer.writeBytes(presetVersion)
  writer.writeVarUint(preset.settingsCodeOrder.length)

  for (const fieldId of preset.settingsCodeOrder) {
    const field = getField(preset, fieldId)
    const inactiveValue = field.kind === 'select' ? field.defaultValue : neutralSettingValue(field)
    const value = Object.hasOwn(settings, fieldId) ? settings[fieldId] : inactiveValue
    if (field.kind === 'checkbox') {
      writer.writeBits(value ? 1 : 0, 1)
    } else if (field.kind === 'select') {
      if (typeof value !== 'string') throw new Error(`Invalid value for ${field.label}.`)
      const index = field.options.indexOf(value)
      writer.writeBits(index, bitsForCardinality(field.options.length))
    } else {
      if (typeof value !== 'string') throw new Error(`Invalid value for ${field.label}.`)
      const bytes = new TextEncoder().encode(value)
      writer.writeVarUint(bytes.byteLength)
      writer.writeBytes(bytes)
    }
  }

  return base64UrlEncode(writer.finish())
}

export function decodeSettingsCode(
  preset: Preset,
  code: string,
): DecodedSettingsCode {
  validatePreset(preset)
  const reader = new BitReader(base64UrlDecode(code))
  const formatVersion = reader.readBits(8)
  if (formatVersion !== CODE_FORMAT_VERSION) {
    throw new Error('Settings code format is invalid or unsupported.')
  }
  const presetVersionLength = reader.readVarUint()
  let presetVersion: string
  try {
    presetVersion = new TextDecoder('utf-8', { fatal: true }).decode(
      reader.readBytes(presetVersionLength),
    )
  } catch {
    throw new Error('Settings code contains an invalid preset version.')
  }
  const encodedCount = reader.readVarUint()
  if (
    !Number.isSafeInteger(encodedCount) ||
    encodedCount < 0 ||
    encodedCount > preset.settingsCodeOrder.length
  ) {
    throw new Error('Settings code snapshot is incompatible with this preset.')
  }

  const settings: PresetSettings = {}
  for (const fieldId of preset.settingsCodeOrder.slice(0, encodedCount)) {
    const field = getField(preset, fieldId)
    let decoded: string | boolean
    if (field.kind === 'checkbox') {
      decoded = reader.readBits(1) === 1
    } else if (field.kind === 'select') {
      const index = reader.readBits(bitsForCardinality(field.options.length))
      const option = field.options[index]
      if (option === undefined) throw new Error(`Settings code has an invalid value for ${field.label}.`)
      decoded = option
    } else {
      const length = reader.readVarUint()
      try {
        decoded = new TextDecoder('utf-8', { fatal: true }).decode(reader.readBytes(length))
      } catch {
        throw new Error(`Settings code has invalid text for ${field.label}.`)
      }
    }
    settings[fieldId] = decoded
  }
  reader.finish()

  const active = activeSettingFieldIds(preset, settings)
  for (const fieldId of Object.keys(settings)) {
    if (active.has(fieldId)) {
      settings[fieldId] = validateSettingValue(getField(preset, fieldId), settings[fieldId])
    } else {
      delete settings[fieldId]
    }
  }
  validateExclusiveCheckboxes(preset, settings)

  return {
    presetVersion,
    settings,
    encodedCount,
    newFieldIds: preset.settingsCodeOrder.slice(encodedCount),
  }
}

export function settingsCodeFromUrl(
  preset: Preset,
  search: string,
): DecodedSettingsCode {
  const params = new URLSearchParams(search)
  if (params.get('preset') !== preset.id) {
    throw new Error('The shared link refers to a different preset.')
  }
  const configCode = params.get('config_code')
  if (!configCode) throw new Error('The shared link does not contain a configuration code.')
  return decodeSettingsCode(preset, configCode)
}

export function createShareUrl(
  preset: Preset,
  settings: PresetSettings,
  baseUrl?: string,
): string {
  return createShareUrlFromCode(preset.id, encodeSettingsCode(preset, settings), baseUrl)
}

export function createShareUrlFromCode(
  presetId: string,
  code: string,
  baseUrl?: string,
  lockLevel = 0,
): string {
  const url = new URL(createPresetUrl(presetId, baseUrl, lockLevel))
  url.searchParams.set('config_code', code)
  return url.toString()
}

export function createPresetUrl(
  presetId: string,
  baseUrl = globalThis.location?.href ?? 'https://localhost/',
  lockLevel = 0,
): string {
  const url = new URL(baseUrl)
  url.search = ''
  url.hash = ''
  url.searchParams.set('preset', presetId)
  if (lockLevel > 0) url.searchParams.set('lock', String(lockLevel))
  return url.toString()
}
