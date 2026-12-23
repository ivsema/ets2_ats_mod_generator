import { describe, expect, it } from 'vitest'
import { flattenPresetModules, PRESETS } from '../src/lib/load-presets'
import type { Preset } from '../src/lib/preset'

function makePreset(id: string): Preset {
  return {
    id,
    version: '1',
    name: id,
    description: 'Preset discovery fixture',
    archiveName: id,
    templates: [{ id: 'base', url: '/base.zip', sha256: 'a'.repeat(64) }],
    iconSource: { templateId: 'base', path: 'mod_icon.jpg' },
    fields: [],
    settingsCodeOrder: [],
    files: [],
    metadata: {
      packageVersion: '1.0',
      displayName: id,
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

describe('preset discovery', () => {
  it('loads the preset definition files automatically', () => {
    expect(PRESETS.map((preset) => preset.id)).toEqual(['ats-background', 'ets2-background', 'optional-mod'])
  })

  it('flattens one or many presets in deterministic module order', () => {
    const presets = flattenPresetModules({
      '../presets/z-last.preset.ts': [makePreset('z-one'), makePreset('z-two')],
      '../presets/a-first.preset.ts': makePreset('a-one'),
    })

    expect(presets.map((preset) => preset.id)).toEqual(['a-one', 'z-one', 'z-two'])
  })

  it('rejects duplicate preset IDs across definition modules', () => {
    expect(() => flattenPresetModules({
      '../presets/a.preset.ts': makePreset('reused-id'),
      '../presets/b.preset.ts': [makePreset('other-id'), makePreset('reused-id')],
    })).toThrow('Duplicate preset id "reused-id"')
  })

  it('rejects empty preset definition arrays', () => {
    expect(() => flattenPresetModules({
      '../presets/empty.preset.ts': [],
    })).toThrow('must export at least one preset')
  })
})
