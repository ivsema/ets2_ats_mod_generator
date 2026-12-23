import { readFileSync } from 'node:fs'
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { buildArchive, outputFileName } from '../src/lib/archive'
import {
  createModDescription,
  expandCompatibleVersions,
  serializeManifest,
} from '../src/lib/metadata'
import { decodeSettingsCode, encodeSettingsCode } from '../src/lib/settings-code'
import {
  initialPresetSettings,
  validatePreset,
  validateSettings,
  type ModMetadata,
  type Preset,
} from '../src/lib/preset'
import preset from './fixtures/first-template.preset'

function metadata(overrides: Partial<ModMetadata> = {}): ModMetadata {
  return {
    packageVersion: '1.2',
    displayName: 'Road "Runner" \\ Edition',
    icon: 'mod_icon.jpg',
    descriptionFile: 'mod_description.txt',
    author: 'A "B" \\ C',
    category: ['Trucks', 'Maps'],
    dlcDependencies: ['dlc_west', 'dlc_east'],
    compatibleVersions: { from: '1.60', to: '1.62' },
    descriptionFragments: [
      { when: { fieldId: 'style', equals: 'classic' }, text: 'Classic mode details.' },
      { when: { fieldId: 'style', equals: 'modern' }, text: 'Modern mode details.' },
      { when: { fieldId: 'extra', equals: 'yes' }, text: 'Optional detail.' },
    ],
    ...overrides,
  }
}

function makePreset(templateDigest: string): Preset {
  return {
    id: 'metadata-test',
    version: '1',
    name: 'Metadata test',
    description: 'Metadata test fixture',
    archiveName: 'metadata-test',
    templates: [{ id: 'base', url: '/base.zip', sha256: templateDigest }],
    iconSource: { templateId: 'base', path: 'mod_icon.jpg' },
    fields: [
      { id: 'style', label: 'Style', defaultValue: 'classic', required: true, maxLength: 20 },
      { id: 'extra', label: 'Extra', defaultValue: 'no', required: true, maxLength: 20 },
    ],
    settingsCodeOrder: ['style', 'extra'],
    files: [
      { templateId: 'base', sourcePath: 'manifest.sii', outputPath: 'MANIFEST.SII' },
      { templateId: 'base', sourcePath: 'mod_description.txt', outputPath: 'mod_description.txt' },
      { templateId: 'base', sourcePath: 'mod_icon.jpg', outputPath: 'mod_icon.jpg' },
    ],
    metadata: metadata(),
  }
}

function asArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(buffer).set(bytes)
  return buffer
}

async function sha256(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', asArrayBuffer(bytes))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

describe('manifest metadata serialization', () => {
  it('escapes strings and emits each configured array value separately', () => {
    const output = serializeManifest(metadata())

    expect(output).toContain('package_version: "1.2"')
    expect(output).toContain('display_name: "Road \\"Runner\\" \\\\ Edition"')
    expect(output).toContain('author: "A \\"B\\" \\\\ C"')
    expect(output.match(/^\s+category\[\]:/gm)).toHaveLength(2)
    expect(output).toContain('category[]: "Trucks"')
    expect(output).toContain('category[]: "Maps"')
    expect(output.match(/^\s+dlc_dependencies\[\]:/gm)).toHaveLength(2)
    expect(output).toContain('dlc_dependencies[]: "dlc_west"')
    expect(output).toContain('dlc_dependencies[]: "dlc_east"')
  })

  it('omits empty array properties and expands both version endpoints', () => {
    const output = serializeManifest(metadata({ category: [], dlcDependencies: [] }))
    expect(output).not.toContain('category[]:')
    expect(output).not.toContain('dlc_dependencies[]:')
    expect(output).not.toContain('mp_mod_optional:')
    expect(expandCompatibleVersions(metadata())).toEqual(['1.60.*', '1.61.*', '1.62.*'])
    expect(output).toContain('compatible_versions[]: "1.60.*"')
    expect(output).toContain('compatible_versions[]: "1.62.*"')
  })

  it('emits optional multiplayer metadata only when explicitly true', () => {
    expect(serializeManifest(metadata({ mpModOptional: true }))).toContain(
      '    mp_mod_optional: true',
    )
    expect(serializeManifest(metadata({ mpModOptional: undefined }))).not.toContain(
      'mp_mod_optional:',
    )
  })

  it('rejects reversed and cross-major compatibility ranges', () => {
    const digest = 'a'.repeat(64)
    const reversed = makePreset(digest)
    reversed.metadata.compatibleVersions = { from: '1.62', to: '1.60' }
    expect(() => validatePreset(reversed)).toThrow('must not precede')

    const crossMajor = makePreset(digest)
    crossMajor.metadata.compatibleVersions = { from: '1.99', to: '2.1' }
    expect(() => validatePreset(crossMajor)).toThrow('same major')
  })

  it('accepts omitted compatible versions and writes no compatibility entries', () => {
    const preset = makePreset('a'.repeat(64))
    delete preset.metadata.compatibleVersions

    expect(() => validatePreset(preset)).not.toThrow()
    expect(expandCompatibleVersions(preset.metadata)).toEqual([])
    expect(serializeManifest(preset.metadata)).not.toContain('compatible_versions')
  })

  it('supports a single exact compatible version without range expansion', () => {
    const configured = metadata({ compatibleVersions: { exact: '1.60' } })
    expect(expandCompatibleVersions(configured)).toEqual(['1.60'])
    expect(serializeManifest(configured)).toContain('compatible_versions[]: "1.60"')
    expect(serializeManifest(configured)).not.toContain('compatible_versions[]: "1.60.*"')
  })
})

describe('conditional mod description', () => {
  it('includes only preset-authored fragments whose explicit form values match', () => {
    const configured = metadata()
    expect(createModDescription(configured, { style: 'classic', extra: 'yes' }, 'c1.test.2.AA')).toBe(
      'Classic mode details.\nOptional detail.',
    )
    expect(createModDescription(configured, { style: 'unknown', extra: 'no' }, 'c1.test.2.AA')).toBe('')
  })

  it('substitutes the configuration code literally and does not append it without a placeholder', () => {
    const configured = metadata({
      descriptionFragments: [
        { text: 'prefix {config_code} suffix {config_code}' },
        { text: 'No implicit append.' },
      ],
    })
    expect(createModDescription(configured, {}, 'c1.preset.0.')).toBe(
      'prefix c1.preset.0. suffix c1.preset.0.\nNo implicit append.',
    )
    expect(createModDescription(metadata({ descriptionFragments: [{ text: 'plain text' }] }), {}, 'code'))
      .toBe('plain text')
  })
})

describe('generated metadata files in the built archive', () => {
  it('overwrites root metadata files and preserves the template icon bytes', async () => {
    const iconBytes = new Uint8Array([0, 3, 17, 255, 42, 128])
    const template = zipSync({
      'manifest.sii': strToU8('old manifest'),
      'mod_description.txt': strToU8('old description'),
      'mod_icon.jpg': iconBytes,
    })
    const preset = makePreset(await sha256(template))
    const outputArchive = await buildArchive(
      preset,
      { style: 'modern', extra: 'yes' },
      { fetcher: async () => new Response(asArrayBuffer(template), { status: 200 }) },
    )
    const files = unzipSync(outputArchive)

    expect(Object.keys(files)).toEqual(['manifest.sii', 'mod_description.txt', 'mod_icon.jpg'])
    expect(strFromU8(files['manifest.sii'])).toBe(serializeManifest(preset.metadata))
    expect(strFromU8(files['mod_description.txt'])).toBe('Modern mode details.\nOptional detail.')
    expect(Array.from(files['mod_icon.jpg'])).toEqual(Array.from(iconBytes))
  })

  it('builds the real test preset with no selections and with the requested options', async () => {
    const iconTemplate = new Uint8Array(
      readFileSync(new URL('./fixtures/templates/first-template.zip', import.meta.url)),
    )
    const mapTemplate = new Uint8Array(
      readFileSync(new URL('../public/templates/map_background_config.zip', import.meta.url)),
    )
    const fsTemplate = new Uint8Array(
      readFileSync(new URL('./fixtures/templates/FS_addon.zip', import.meta.url)),
    )
    expect(await sha256(iconTemplate)).toBe(preset.templates[0].sha256)
    expect(await sha256(mapTemplate)).toBe(preset.templates[1].sha256)
    expect(await sha256(fsTemplate)).toBe(preset.templates[2].sha256)
    expect(preset.iconSource).toEqual({
      templateId: 'icon-template',
      path: 'mod_icon.jpg',
    })
    expect(preset.files).toEqual([])
    expect(preset.computedParameters).toEqual([{
      name: 'expand_horizontal',
      expression: '(900 * monitor-resolution[0] / monitor-resolution[1]) - 1440',
      when: { fieldId: 'fullscreen-map', equals: true },
    }])
    expect(preset.inclusions).toHaveLength(2)
    expect(preset.inclusions?.[0]).toMatchObject({
      templateId: 'map-background',
      mode: 'files',
      paths: ['def/map_data.sii'],
      parameterEdits: [{
        path: 'def/map_data.sii',
        params: [{
          block: '.map.data',
          params: [
            { key: 'ui_map_camera_min', value: '(-198000000, -31000000)' },
            { key: 'ui_map_camera_max', value: '(198000000, 31000000)' },
          ],
        }],
      }],
    })
    expect(preset.inclusions?.[1]).toMatchObject({
      templateId: 'fs-addon',
      mode: 'files',
      paths: ['ui/cargo_market.sii'],
      parameterEdits: [{
        path: 'ui/cargo_market.sii',
        params: expect.arrayContaining([
          {
            block: '_nameless.008103681',
            params: expect.arrayContaining([
              { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            ]),
          },
          {
            block: '_nameless.008103682',
            params: expect.arrayContaining([
              { key: 'area_r', expression: 'coords_r + (expand_horizontal / 2)' },
            ]),
          },
        ]),
      }],
    })
    expect(() => validateSettings(preset, {
      'fullscreen-map': false,
      'monitor-resolution': '1920x1080',
      'order-map-zoom': true,
      'order-explored-roads': true,
    })).toThrow('Only one option')

    const build = (settings: Record<string, string | boolean>) =>
      buildArchive(preset, settings, {
        fetcher: async (url) => new Response(
          asArrayBuffer(
            url.endsWith('map_background_config.zip')
              ? mapTemplate
              : url.endsWith('FS_addon.zip') ? fsTemplate : iconTemplate,
          ),
          { status: 200 },
        ),
      })

    const baseline = unzipSync(await build({ 'monitor-resolution': '' }))
    const selected = unzipSync(await build({
      'fullscreen-map': true,
      'monitor-resolution': '2520x1080',
      'order-map-zoom': false,
      'order-explored-roads': true,
    }))
    const zoomSelected = unzipSync(await build({
      'fullscreen-map': false,
      'monitor-resolution': '1920x1080',
      'order-map-zoom': true,
      'order-explored-roads': false,
    }))
    const iconFromSource = unzipSync(iconTemplate)['mod_icon.jpg']
    const originalFsAddon = unzipSync(fsTemplate)['ui/cargo_market.sii']
    const baselineCode = encodeSettingsCode(preset, {})
    const selectedCode = encodeSettingsCode(preset, {
      'fullscreen-map': true,
      'monitor-resolution': '2520x1080',
      'order-map-zoom': false,
      'order-explored-roads': true,
    })
    const zoomCode = encodeSettingsCode(preset, {
      'fullscreen-map': false,
      'monitor-resolution': '1920x1080',
      'order-map-zoom': true,
      'order-explored-roads': false,
    })

    expect(Object.keys(baseline)).toEqual([
      'def/map_data.sii',
      'manifest.sii',
      'mod_description.txt',
      'mod_icon.jpg',
    ])
    expect(Object.keys(selected)).toEqual([
      'def/map_data.sii',
      'manifest.sii',
      'mod_description.txt',
      'mod_icon.jpg',
      'ui/cargo_market.sii',
    ])
    expect(zoomSelected).not.toHaveProperty('ui/cargo_market.sii')
    expect(strFromU8(baseline['mod_description.txt'])).toBe(
      `изменяет интерефейс игры\r\n\n\r\nкод конфигурации мода: ${baselineCode}`,
    )
    expect(strFromU8(selected['mod_description.txt'])).toBe(
      [
        'изменяет интерефейс игры\r\n',
        '- полноэкранная карта под пропорции экрана 2520x1080',
        '- в меню заказов исследованные дороги выделены другим цветом',
        `\r\nкод конфигурации мода: ${selectedCode}`,
      ].join('\n'),
    )
    expect(strFromU8(zoomSelected['mod_description.txt'])).toBe(
      [
        'изменяет интерефейс игры\r\n',
        ' - в меню ввыбора заказа можно приближать карту  ',
        `\r\nкод конфигурации мода: ${zoomCode}`,
      ].join('\n'),
    )
    expect(outputFileName(preset, baselineCode)).toBe(`test-mod-${baselineCode}.scs`)
    expect(strFromU8(baseline['manifest.sii'])).toContain('display_name: "тестовый мод"')
    expect(strFromU8(baseline['manifest.sii'])).toContain('package_version: "0.1 alpha"')
    expect(strFromU8(baseline['manifest.sii'])).toContain('author: "ivsema"')
    const manifest = strFromU8(baseline['manifest.sii'])
    expect(manifest.match(/category\[\]:/g)).toHaveLength(3)
    expect(manifest).toContain('category[]: "ui"')
    expect(manifest).toContain('category[]: "other"')
    expect(manifest).toContain('category[]: "graphics"')
    expect(strFromU8(baseline['manifest.sii'])).not.toContain('dlc_dependencies[]:')
    expect(manifest.match(/compatible_versions\[\]: "[^"]+"/g)).toEqual([
      'compatible_versions[]: "1.58.*"',
      'compatible_versions[]: "1.59.*"',
      'compatible_versions[]: "1.60.*"',
      'compatible_versions[]: "1.61.*"',
      'compatible_versions[]: "1.62.*"',
      'compatible_versions[]: "1.63.*"',
    ])
    expect(Array.from(baseline['mod_icon.jpg'])).toEqual(Array.from(iconFromSource))
    expect(Array.from(selected['mod_icon.jpg'])).toEqual(Array.from(iconFromSource))
    const selectedCargo = strFromU8(selected['ui/cargo_market.sii'])
    expect(selectedCargo).toMatch(
      /: _nameless\.008103681 \{[\s\S]*?coords_l: -330[\s\S]*?coords_r: 1770[\s\S]*?area_l: -330[\s\S]*?area_r: 1770/,
    )
    expect(selectedCargo).toMatch(
      /: _nameless\.008103682 \{[\s\S]*?coords_l: -323[\s\S]*?coords_r: 1763[\s\S]*?area_l: -323[\s\S]*?area_r: 1763/,
    )
    expect(strFromU8(baseline['def/map_data.sii'])).toContain(
      'ui_map_camera_min: (-198000000, -31000000)',
    )
    expect(strFromU8(selected['def/map_data.sii'])).toContain(
      'ui_map_camera_min: (-198000000, -31000000)',
    )
    expect(Array.from(selected['ui/cargo_market.sii'])).not.toEqual(Array.from(originalFsAddon))
    const getBlock = (contents: string, id: string) => {
      const marker = `: ${id} {`
      const start = contents.indexOf(marker)
      expect(start).toBeGreaterThanOrEqual(0)
      const end = contents.indexOf('\n}', start)
      expect(end).toBeGreaterThan(start)
      return contents.slice(start, end)
    }
    const parameterValue = (contents: string, blockId: string, key: string) => {
      const block = getBlock(contents, blockId)
      const match = new RegExp(`^[\\t ]*${key}: ([^#\\r\\n]+)`, 'm').exec(block)
      expect(match).not.toBeNull()
      return match?.[1].trim()
    }
    for (const [blockId, expected] of [
      ['_nameless.008103681', ['-330', '1770', '-330', '1770']],
      ['_nameless.008103682', ['-323', '1763', '-323', '1763']],
    ] as const) {
      expect([
        parameterValue(selectedCargo, blockId, 'coords_l'),
        parameterValue(selectedCargo, blockId, 'coords_r'),
        parameterValue(selectedCargo, blockId, 'area_l'),
        parameterValue(selectedCargo, blockId, 'area_r'),
      ]).toEqual(expected)
    }
  })

  it('round-trips exact resolutions and rejects the previous code format', () => {
    expect(() => decodeSettingsCode(preset, 'AQExBCc')).toThrow('Settings code format is invalid or unsupported.')

    const draft = initialPresetSettings(preset)
    expect(draft['monitor-resolution']).toBe('')
    expect(() => encodeSettingsCode(preset, { ...draft, 'fullscreen-map': true }))
      .toThrow('Введите положительные целые ширину и высоту')

    const settings = validateSettings(preset, {
      'fullscreen-map': true,
      'monitor-resolution': '3440x1440',
    })
    expect(decodeSettingsCode(preset, encodeSettingsCode(preset, settings)).settings)
      .toEqual(settings)
    expect(() => encodeSettingsCode(preset, { ...settings, 'monitor-resolution': '1920x0' }))
      .toThrow('Введите положительные целые ширину и высоту')
    const disabledCode = encodeSettingsCode(preset, { 'fullscreen-map': false, 'monitor-resolution': '' })
    expect(disabledCode).toBe(encodeSettingsCode(preset, {}))
    expect(decodeSettingsCode(preset, disabledCode).settings).not.toHaveProperty('monitor-resolution')
  })
})
