import type { Preset, PresetSettings } from './preset'

export function readPresetLock(params: URLSearchParams) {
  const raw = params.get('lock') ?? ''
  const parsed = Number(raw)
  const level = params.get('preset') && /^\d+$/.test(raw) && Number.isSafeInteger(parsed)
    ? parsed
    : 0
  return { level, fieldLevel: params.get('config_code') ? level : 0 }
}

export function lockedFieldIds(preset: Preset, settings: PresetSettings, level: number): Set<string> {
  const locked = new Set<string>()
  const lockedGroups = new Set<string>()
  if (!level) return locked

  for (const field of preset.fields) {
    if (level < (field.lockLevel ?? 1)) continue
    locked.add(field.id)
    if (field.kind === 'checkbox' && field.exclusiveGroup && (settings[field.id] ?? field.defaultValue)) {
      lockedGroups.add(field.exclusiveGroup)
    }
  }
  // Selecting a sibling would clear the locked checkbox.
  for (const field of preset.fields) {
    if (field.kind === 'checkbox' && field.exclusiveGroup && lockedGroups.has(field.exclusiveGroup)) {
      locked.add(field.id)
    }
  }
  return locked
}
