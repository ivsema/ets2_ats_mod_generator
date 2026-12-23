import type { Preset } from './preset'

export interface OptionalModPreset {
  id: string
  name: string
  version: string
  description: string
  supportedCategories: string[]
}

export type WorkshopPreset = Preset | OptionalModPreset
type PresetDefinition = WorkshopPreset | WorkshopPreset[]

export function flattenPresetModules(
  modules: Record<string, PresetDefinition>,
): WorkshopPreset[] {
  const presets: WorkshopPreset[] = []
  const presetIds = new Set<string>()
  const modulePaths = Object.keys(modules).sort((left, right) =>
    left < right ? -1 : left > right ? 1 : 0,
  )

  for (const modulePath of modulePaths) {
    const definition = modules[modulePath]
    if (Array.isArray(definition) && definition.length === 0) {
      throw new Error(`Preset definition ${modulePath} must export at least one preset.`)
    }
    for (const preset of Array.isArray(definition) ? definition : [definition]) {
      if (!preset || typeof preset.id !== 'string' || preset.id.length === 0) {
        throw new Error(`Preset definition ${modulePath} must export preset objects with an id.`)
      }
      if (presetIds.has(preset.id)) {
        throw new Error(`Duplicate preset id "${preset.id}" in ${modulePath}.`)
      }
      presetIds.add(preset.id)
      presets.push(preset)
    }
  }

  return presets
}

const presetModules = import.meta.glob<PresetDefinition>('../presets/*.preset.ts', {
  eager: true,
  import: 'default',
})

export const PRESETS = flattenPresetModules(presetModules)
