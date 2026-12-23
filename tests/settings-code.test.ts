import { describe, expect, it } from 'vitest'
import { outputFileName } from '../src/lib/archive'
import { decodeSettingsCode, encodeSettingsCode } from '../src/lib/settings-code'
import { neutralSettingValue, validatePreset, validateSettings, type Preset } from '../src/lib/preset'

function makePreset(version = '1', fieldsExtension: Preset['fields'] = []): Preset {
  const fields: Preset['fields'] = [
    { kind: 'checkbox', id: 'fullscreen-map', label: 'Fullscreen', defaultValue: false },
    {
      kind: 'select',
      id: 'monitor-aspect-ratio',
      label: 'Aspect ratio',
      defaultValue: '16:9',
      options: ['4:3', '16:9', '16:10', '21:9', '32:9'],
      required: true,
    },
    { kind: 'checkbox', id: 'zoom', label: 'Zoom', defaultValue: false },
    ...fieldsExtension,
  ]
  return {
    id: 'first-template-test',
    version,
    name: 'Test',
    description: 'Test preset',
    templates: [{ id: 'base', url: '/base.zip', sha256: 'a'.repeat(64) }],
    iconSource: { templateId: 'base', path: 'mod_icon.jpg' },
    fields,
    settingsCodeOrder: fields.map((field) => field.id),
    files: [],
    archiveName: 'test-mod',
    metadata: {
      packageVersion: '0.1 alpha',
      displayName: 'Test',
      icon: 'mod_icon.jpg',
      descriptionFile: 'mod_description.txt',
      author: 'Test',
      category: [],
      dlcDependencies: [],
      compatibleVersions: { exact: '1.60' },
      descriptionFragments: [],
    },
  }
}

describe('settings code', () => {
  it('round-trips explicit booleans and compact enum values', () => {
    const preset = makePreset()
    const settings = {
      'fullscreen-map': true,
      'monitor-aspect-ratio': '21:9',
      zoom: false,
    }
    const code = encodeSettingsCode(preset, settings)
    const decoded = decodeSettingsCode(preset, code)

    expect(code).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(code).not.toContain('=')
    expect(code).not.toContain('first-template-test')
    expect(code).not.toContain('Test')
    expect(decoded.settings).toEqual(settings)
    expect(decoded.presetVersion).toBe('1')
    expect(decoded).not.toHaveProperty('presetId')
    expect(decoded).not.toHaveProperty('presetName')
    expect(decoded.encodedCount).toBe(3)
    expect(decoded.newFieldIds).toEqual([])
  })

  it('round-trips URL-safe Unicode text values and validates the serialization order', () => {
    const preset = makePreset()
    preset.fields.push({
      id: 'author-note',
      label: 'Author note',
      defaultValue: '',
      required: false,
      maxLength: 20,
    })
    preset.settingsCodeOrder.push('author-note')
    const settings = {
      'fullscreen-map': false,
      'monitor-aspect-ratio': '16:9',
      zoom: false,
      'author-note': 'Привет',
    }
    const code = encodeSettingsCode(preset, settings)
    expect(decodeSettingsCode(preset, code).settings).toEqual(settings)
    expect(code).toMatch(/^[A-Za-z0-9._-]+$/)

    preset.settingsCodeOrder[4] = 'missing-field'
    expect(() => validatePreset(preset)).toThrow('list every configurable field')
  })

  it('does not depend on UI order and records preset version without requiring a match', () => {
    const preset = makePreset()
    preset.settingsCodeOrder = ['zoom', 'fullscreen-map', 'monitor-aspect-ratio']
    const settings = {
      'fullscreen-map': true,
      'monitor-aspect-ratio': '16:10',
      zoom: true,
    }
    const code = encodeSettingsCode(preset, settings)
    const uiReordered = { ...preset, fields: [...preset.fields].reverse() }
    expect(encodeSettingsCode(uiReordered, settings)).toBe(code)

    const newerVersion = { ...uiReordered, version: '42', metadata: { ...preset.metadata, packageVersion: '9.9' } }
    const newVersionCode = encodeSettingsCode(newerVersion, settings)
    expect(newVersionCode).not.toBe(code)
    expect(decodeSettingsCode(newerVersion, code)).toMatchObject({
      presetVersion: '1',
      settings,
      newFieldIds: [],
    })
    expect(decodeSettingsCode(newerVersion, newVersionCode).presetVersion).toBe('42')
  })

  it('restores an old order prefix and reports appended settings without applying defaults', () => {
    const oldPreset = makePreset('1')
    const oldCode = encodeSettingsCode(oldPreset, {
      'fullscreen-map': true,
      'monitor-aspect-ratio': '21:9',
      zoom: false,
    })
    const newPreset = makePreset('2', [
      { kind: 'checkbox', id: 'new-toggle', label: 'New toggle', defaultValue: true },
      {
        kind: 'select',
        id: 'new-select',
        label: 'New select',
        defaultValue: 'A',
        options: ['A', 'B'],
        required: true,
      },
    ])
    const decoded = decodeSettingsCode(newPreset, oldCode)

    expect(decoded.settings).toEqual({
      'fullscreen-map': true,
      'monitor-aspect-ratio': '21:9',
      zoom: false,
    })
    expect(decoded.newFieldIds).toEqual(['new-toggle', 'new-select'])
    expect(decoded.settings['new-toggle']).toBeUndefined()
    expect(decoded.settings['new-select']).toBeUndefined()
    expect(decoded.presetVersion).toBe('1')
    expect(neutralSettingValue(newPreset.fields[3])).toBe(false)
    expect(neutralSettingValue(newPreset.fields[4])).toBe('')
  })

  it('creates the exact .scs filename from archive name and config code', () => {
    const preset = makePreset('../1.2 alpha!')
    const code = encodeSettingsCode(preset, {
      'fullscreen-map': false,
      'monitor-aspect-ratio': '16:9',
      zoom: false,
    })
    const filename = outputFileName(preset, code)

    expect(filename).toBe(`test-mod-${code}.scs`)
    expect(filename).toMatch(/\.scs$/)
  })

  it('applies chained field conditions independently of the field and code order', () => {
    const preset = makePreset('1', [{
      id: 'notes',
      label: 'Notes',
      defaultValue: 'Ready',
      required: true,
      maxLength: 10,
      when: { fieldId: 'zoom', equals: false },
    }])
    const zoom = preset.fields.find((field) => field.id === 'zoom')!
    zoom.when = { fieldId: 'fullscreen-map', equals: true }
    preset.fields.reverse()
    preset.settingsCodeOrder.reverse()

    const inactive = { 'fullscreen-map': false, zoom: false, notes: '' }
    expect(decodeSettingsCode(preset, encodeSettingsCode(preset, inactive)).settings)
      .toEqual({ 'fullscreen-map': false, 'monitor-aspect-ratio': '16:9' })
    expect(() => validateSettings(preset, { ...inactive, 'fullscreen-map': true }))
      .toThrow('Notes is required')

    const fullscreen = preset.fields.find((field) => field.id === 'fullscreen-map')!
    fullscreen.when = { fieldId: 'zoom', equals: true }
    expect(() => validatePreset(preset)).toThrow('Cyclic setting condition')
  })
})
