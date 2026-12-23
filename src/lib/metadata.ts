import { matchesPresetCondition } from './computed-parameters'
import type { ComputedValue, ModMetadata, PresetSettings } from './preset'

function quoteSiiString(value: string): string {
  return `"${value.replaceAll('\\', '\\\\').replaceAll('"', '\\"')}"`
}

export function expandCompatibleVersions(metadata: ModMetadata): string[] {
  const versions = metadata.compatibleVersions
  if (versions === undefined) return []
  if ('exact' in versions) {
    return [versions.exact]
  }
  const [major, firstMinor] = versions.from.split('.').map(Number)
  const [, lastMinor] = versions.to.split('.').map(Number)
  return Array.from(
    { length: lastMinor - firstMinor + 1 },
    (_, index) => `${major}.${firstMinor + index}.*`,
  )
}

export function serializeManifest(metadata: ModMetadata): string {
  const lines = [
    'SiiNunit',
    '{',
    'mod_package : .package_name',
    '{',
    `    package_version: ${quoteSiiString(metadata.packageVersion)}`,
    `    display_name: ${quoteSiiString(metadata.displayName)}`,
    `    icon: ${quoteSiiString(metadata.icon)}`,
    `    description_file: ${quoteSiiString(metadata.descriptionFile)}`,
    `    author: ${quoteSiiString(metadata.author)}`,
    ...metadata.category.map((value) => `    category[]: ${quoteSiiString(value)}`),
    ...metadata.dlcDependencies.map(
      (value) => `    dlc_dependencies[]: ${quoteSiiString(value)}`,
    ),
    ...(metadata.mpModOptional === true ? ['    mp_mod_optional: true'] : []),
    ...expandCompatibleVersions(metadata).map(
      (version) => `    compatible_versions[]: ${quoteSiiString(version)}`,
    ),
    '}',
    '}',
  ]
  return `${lines.join('\n')}\n`
}

export function createModDescription(
  metadata: ModMetadata,
  settings: PresetSettings,
  configCode: string,
  globals: Readonly<Record<string, ComputedValue>> = {},
): string {
  return metadata.descriptionFragments
    .filter((fragment) => matchesPresetCondition(fragment.when, settings, globals))
    .map((fragment) => {
      let text = fragment.text.replaceAll('{config_code}', configCode)
      if (fragment.appendField) {
        const value = settings[fragment.appendField]
        if (typeof value !== 'string') {
          throw new Error(`Description fragment field is not text: ${fragment.appendField}`)
        }
        text += value
      }
      return text
    })
    .join('\n')
}
