import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { describe, expect, it, vi } from 'vitest'
import { buildArchive, createIconPreview } from '../src/lib/archive'
import { planIcon } from '../src/lib/icon'
import { createPresetUrl, createShareUrl, settingsCodeFromUrl } from '../src/lib/settings-code'
import {
  validateArchivePath,
  validatePreset,
  validateSettings,
  type ParameterEditBlock,
  type Preset,
} from '../src/lib/preset'

function asArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(buffer).set(bytes)
  return buffer
}

async function sha256(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', asArrayBuffer(bytes))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function makePreset(digest: string): Preset {
  return {
    id: 'test-mod',
    version: '1',
    name: 'Test mod',
    description: 'Fixture preset',
    archiveName: 'test-mod',
    templates: [{ id: 'base', url: '/templates/base.zip', sha256: digest }],
    iconSource: { templateId: 'base', path: 'mod_icon.jpg' },
    fields: [{
      id: 'driver',
      label: 'Driver name',
      defaultValue: 'Alex',
      required: true,
      maxLength: 40,
    }],
    settingsCodeOrder: ['driver'],
    files: [{
      templateId: 'base',
      sourcePath: 'manifest.sii',
      outputPath: 'def/manifest.sii',
      replacements: [{ token: '{{driver}}', fieldId: 'driver' }],
    }],
    metadata: {
      packageVersion: '1.0',
      displayName: 'Test mod',
      icon: 'mod_icon.jpg',
      descriptionFile: 'mod_description.txt',
      author: 'Test author',
      category: [],
      dlcDependencies: [],
      compatibleVersions: { from: '1.60', to: '1.62' },
      descriptionFragments: [],
    },
  }
}

function mockFetcher(bytes: Uint8Array): typeof fetch {
  return async () => new Response(asArrayBuffer(bytes), { status: 200 })
}

describe('dynamic mod icons', () => {
  it('resolves text once, preserves layer order and applies both kinds of condition', () => {
    const preset = makePreset('0'.repeat(64))
    preset.computedParameters = [{ name: 'zoom', value: 2 }]
    preset.templates.push({ id: 'logos', url: '/logos.zip', sha256: '1'.repeat(64) })
    preset.iconSource.layers = [
      { kind: 'text', text: '{author} {display_name} {package_version} {config_code}' },
      { kind: 'image', path: 'a.png', when: { parameterName: 'zoom', equals: 2 } },
      { kind: 'image', path: 'b.png', templateId: 'logos', when: { fieldId: 'driver', equals: 'Alex' } },
      { kind: 'text', text: '{field:driver} {parameter:zoom} ', appendField: 'driver' },
    ]
    validatePreset(preset)
    const plan = planIcon(preset, { driver: '{author}' }, { zoom: 2 }, 'abc')
    expect(plan.layers).toEqual([
      { kind: 'text', text: 'Test author Test mod 1.0 abc' },
      preset.iconSource.layers[1],
      { kind: 'text', text: '{author} 2 {author}', appendField: 'driver' },
    ])
    expect(plan.paths.get('base')).toEqual(new Set(['mod_icon.jpg', 'a.png']))
    expect(plan.paths.has('logos')).toBe(false)
    expect(plan.reserved.get('logos')).toContain('b.png')
    const second = planIcon(preset, { driver: 'Alex' }, {}, 'xyz')
    expect(second.paths.get('logos')).toContain('b.png')
    expect(second.layers.at(-1)).toMatchObject({ text: 'Alex  Alex' })
  })

  it.each([
    { kind: 'image', path: '../bad.png' },
    { kind: 'image', path: 'a.jpg', width: 0 },
    { kind: 'image', path: 'a.png', templateId: 'missing' },
    { kind: 'text', text: '{field:missing}' },
    { kind: 'text', text: '{parameter:missing}' },
    { kind: 'text', text: 'A', opacity: 1.1 },
    { kind: 'text', text: 'A', when: { fieldId: 'driver', equals: true } },
  ] as const)('rejects invalid layer %j', (layer) => {
    const preset = makePreset('0'.repeat(64))
    preset.iconSource.layers = [layer]
    expect(() => validatePreset(preset)).toThrow(/icon|archive path/i)
  })

  it('checks output format and quality even when rendering just the background', () => {
    const preset = makePreset('0'.repeat(64))
    preset.iconSource.layers = []
    preset.metadata.icon = 'icon.png'
    expect(() => validatePreset(preset)).toThrow(/Dynamic icon/)
    preset.metadata.icon = 'icon.jpg'
    preset.iconSource.quality = -1
    expect(() => validatePreset(preset)).toThrow(/Dynamic icon/)
  })

  it('uses the same JPEG for preview and archive and omits active and inactive artwork', async () => {
    const template = zipSync({
      'bg.png': new Uint8Array([1]),
      'overlay.png': new Uint8Array([2]),
      'inactive.png': new Uint8Array([3]),
      'keep.txt': strToU8('ok'),
    })
    const preset = makePreset(await sha256(template))
    preset.files = []
    preset.inclusions = [{ mode: 'all', templateId: 'base' }]
    preset.iconSource = {
      templateId: 'base', path: 'bg.png', quality: 0.9,
      layers: [
        { kind: 'image', path: 'overlay.png' },
        { kind: 'image', path: 'inactive.png', when: { fieldId: 'driver', equals: 'Bob' } },
        { kind: 'text', text: 'Водитель {field:driver}', x: 10, y: 20 },
      ],
    }
    const jpeg = new Uint8Array([255, 216, 255, 217])
    const drawImage = vi.fn()
    const fillText = vi.fn()
    const toBlob = vi.fn((done: BlobCallback, type: string) => done(new Blob([jpeg], { type })))
    const canvases: HTMLCanvasElement[] = []
    const createElement = () => {
      const canvas = { toBlob, getContext: () => ({
        canvas, drawImage, fillText, scale: vi.fn(), save: vi.fn(), restore: vi.fn(), fillRect: vi.fn(),
      }) }
      canvases.push(canvas as unknown as HTMLCanvasElement)
      return canvas
    }
    vi.stubGlobal('document', { createElement, fonts: { load: vi.fn() } })
    const bitmap = vi.fn(async () => ({ width: 552, height: 324, close: vi.fn() }))
    vi.stubGlobal('createImageBitmap', bitmap)
    try {
      const fetcher = vi.fn(mockFetcher(template))
      const preview = createIconPreview(preset, fetcher)
      const settings = { driver: 'Alex' }
      await preview(settings)
      expect(canvases[1]).toMatchObject({ width: 276, height: 162 })
      expect(bitmap).toHaveBeenCalledTimes(2)
      expect(drawImage).toHaveBeenNthCalledWith(2, expect.anything(), 0, 0, 276, 162)
      expect(fillText).toHaveBeenCalledWith('Водитель Alex', 10, 20, undefined)
      expect(toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.9)
      const bytes = await preview(settings)
      expect(fetcher).toHaveBeenCalledTimes(1)
      const out = unzipSync(await buildArchive(preset, settings, { fetcher }))
      expect(out['mod_icon.jpg']).toEqual(bytes)
      expect(Object.keys(out).sort()).toEqual(['keep.txt', 'manifest.sii', 'mod_description.txt', 'mod_icon.jpg'])
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('checks template integrity for previews before decoding images', async () => {
    const preset = makePreset('0'.repeat(64))
    preset.iconSource.layers = []
    const preview = createIconPreview(preset, mockFetcher(zipSync({})))
    await expect(preview({ driver: 'Alex' })).rejects.toThrow('SHA-256')
  })
})

describe('declarative SII edits', () => {
  const source = [
    'SiiNunit', '{', 'ui::group : root {',
    '  my_children: 2',
    '  my_children[0]: a # keep',
    '  my_children[1]: b',
    '  obsolete[0]: stale',
    '}', 'ui::text : a {', '  x: 10', '} # anchor',
    'ui::text : b {', '  x: 20', '}',
    'ui::text : stale {', '  x: 30', '}', '}', '',
  ].join('\r\n')

  async function transform(params: ParameterEditBlock[]) {
    const template = zipSync({ 'mod_icon.jpg': new Uint8Array([7]), 'ui/test.sii': strToU8(source) })
    const preset = makePreset(await sha256(template))
    preset.files = []
    preset.inclusions = [{
      templateId: 'base',
      mode: 'all',
      parameterEdits: [{ path: 'ui/test.sii', params }],
    }]
    const output = await buildArchive(preset, { driver: 'Alex' }, { fetcher: mockFetcher(template) })
    return strFromU8(unzipSync(output)['ui/test.sii'])
  }

  it('uses each original block for grouped edits and inserts siblings in declaration order', async () => {
    const result = await transform([
      { block: ['a', 'b'], params: [{ key: 'x', expression: 'x + 5' }] },
      { block: 'root', params: [
        { key: 'my_children', expression: 'my_children + 1' },
        { key: 'my_children[0]', value: 'b' },
        { key: 'my_children[1]', value: 'a' },
        { key: 'obsolete[0]', action: 'remove' },
        { key: 'my_children[2]', action: 'add', after: 'my_children[1]', value: 'new' },
      ] },
      { block: 'stale', action: 'remove' },
      { block: 'new', action: 'add', after: 'a', type: 'ui::text', params: [
        { key: 'x', expression: '2 * 3' },
      ] },
      { block: 'other', action: 'add', after: 'a', type: 'ui::text', params: [] },
    ])
    expect(result).toContain('my_children: 3\r\n  my_children[0]: b # keep\r\n  my_children[1]: a\r\n  my_children[2]: new')
    expect(result).not.toContain('stale')
    expect(result).not.toContain('obsolete[0]')
    expect(result).toContain('x: 15\r\n} # anchor\r\n\r\nui::text : new {\r\n x: 6\r\n}\r\n\r\nui::text : other')
    expect(result).toContain('x: 25')
    expect(result).not.toMatch(/(?<!\r)\n/)
  })

  it('replaces a whole block with values calculated from the original', async () => {
    const result = await transform([{
      block: 'b', action: 'replace', type: 'ui::group',
      params: [{ key: 'width', expression: 'x * 2' }],
    }])
    expect(result).toContain('ui::group : b {\r\n width: 40\r\n}')
    expect(result).not.toContain('x: 20')
  })

  it('rejects invalid groups, indexes, anchors and insertions over existing data', async () => {
    await expect(transform([{ block: ['a', 'a'], action: 'remove' }])).rejects.toThrow('unique blocks')
    await expect(transform([{ block: [], action: 'remove' }])).rejects.toThrow('Invalid block')
    await expect(transform([{ block: ['a', 'absent'], action: 'remove' }])).rejects.toThrow('missing block')
    for (const key of ['my_children[]', 'my_children[-1]', 'my_children[01]', 'my_children[x]']) {
      await expect(transform([{ block: 'root', params: [{ key, action: 'remove' }] }]))
        .rejects.toThrow('Invalid parameter key')
    }
    await expect(transform([{ block: 'a', action: 'add', type: 'ui::text', after: 'b', params: [] }]))
      .rejects.toThrow('already exists')
    await expect(transform([{ block: 'c', action: 'add', type: 'ui::text', after: 'absent', params: [] }]))
      .rejects.toThrow('missing block absent')
    await expect(transform([{ block: 'root', params: [
      { key: 'my_children[0]', action: 'add', after: 'my_children', value: 'b' },
    ] }])).rejects.toThrow('already contains')
  })
})

describe('preset validation and sharing', () => {
  it('rejects unsafe archive paths and duplicate output paths', () => {
    expect(() => validateArchivePath('../outside.sii')).toThrow('Unsafe archive path')
    expect(() => validateArchivePath('folder\\file.sii')).toThrow('Unsafe archive path')
    expect(() => validateArchivePath('C:/outside.sii')).toThrow('Unsafe archive path')
    expect(() => validateArchivePath('data/CON.txt')).toThrow('Unsafe archive path')
    expect(validateArchivePath('def/manifest.sii')).toBe('def/manifest.sii')

    const preset = makePreset('a'.repeat(64))
    preset.files.push({
      templateId: 'base',
      sourcePath: 'other.sii',
      outputPath: 'DEF/manifest.sii',
    })
    expect(() => validatePreset(preset)).toThrow('Duplicate output path')
  })

  it('requires unique nested parameter edit paths, blocks, and keys', () => {
    const preset = makePreset('a'.repeat(64))
    const edit = () => ({
      path: 'def/map_data.sii',
      params: [{
        block: 'target.block',
        params: [{ key: 'value', expression: '1' }],
      }],
    })
    preset.inclusions = [{
      templateId: 'base',
      mode: 'files',
      paths: ['def/map_data.sii'],
      parameterEdits: [edit()],
    }]
    expect(() => validatePreset(preset)).not.toThrow()

    preset.inclusions[0].parameterEdits = [{
      path: 'def/map_data.sii',
      params: [{
        block: 'target.block',
        params: [
          { key: 'value', expression: '1' },
          { key: 'value', expression: '2' },
        ],
      }],
    }]
    expect(() => validatePreset(preset)).toThrow('unique keys')

    preset.inclusions[0].parameterEdits = [{
      path: 'def/map_data.sii',
      params: [
        { block: 'target.block', params: [{ key: 'value', expression: '1' }] },
        { block: 'target.block', params: [{ key: 'other', expression: '2' }] },
      ],
    }]
    expect(() => validatePreset(preset)).toThrow('unique blocks')

    preset.inclusions[0].parameterEdits = [edit(), edit()]
    expect(() => validatePreset(preset)).toThrow('unique included path')
  })

  it('validates the explicit icon source template and archive path', () => {
    const preset = makePreset('a'.repeat(64))
    expect(() => validatePreset(preset)).not.toThrow()

    preset.iconSource = { templateId: 'missing-template', path: 'mod_icon.jpg' }
    expect(() => validatePreset(preset)).toThrow('icon source must reference a template')

    preset.iconSource = { templateId: 'base', path: '../mod_icon.jpg' }
    expect(() => validatePreset(preset)).toThrow('Unsafe archive path')
  })

  it('shares a preset without carrying over the current configuration', () => {
    const source = 'https://builder.example/build?preset=old&config_code=abc#section'
    expect(createPresetUrl('test-mod', source)).toBe('https://builder.example/build?preset=test-mod')
  })

  it('shares and restores only validated preset fields', () => {
    const preset = makePreset('a'.repeat(64))
    const settings = { driver: 'Mila' }
    const link = createShareUrl(preset, settings, 'https://builder.example/build?old=yes#section')
    const url = new URL(link)

    expect([...url.searchParams.keys()]).toEqual(['preset', 'config_code'])
    expect(url.searchParams.get('preset')).toBe(preset.id)
    expect(url.hash).toBe('')
    expect(settingsCodeFromUrl(preset, url.search)).toMatchObject({
      presetVersion: preset.version,
      settings,
    })
    expect(() => validateSettings(preset, { driver: 'Mila', arbitrary: 'value' })).toThrow(
      'unknown field',
    )
    expect(() => settingsCodeFromUrl(preset, '?preset=test-mod&config_code=not-a-code')).toThrow(
      'invalid',
    )
  })
})

describe('browser ZIP build', () => {
  it('selects and transforms files and emits byte-identical ZIPs', async () => {
    const template = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"\r\n'),
      'unused.txt': strToU8('not copied'),
      'mod_icon.jpg': new Uint8Array([7, 0, 5, 255]),
    })
    const preset = makePreset(await sha256(template))
    const settings = { driver: 'Mila' }

    const first = await buildArchive(preset, settings, { fetcher: mockFetcher(template) })
    const second = await buildArchive(preset, settings, { fetcher: mockFetcher(template) })
    const output = unzipSync(first)

    expect(Array.from(first)).toEqual(Array.from(second))
    expect(Object.keys(output)).toEqual([
      'def/manifest.sii',
      'manifest.sii',
      'mod_description.txt',
      'mod_icon.jpg',
    ])
    expect(strFromU8(output['def/manifest.sii'])).toBe('driver: "Mila"\n')
    expect(Array.from(output['mod_icon.jpg'])).toEqual([7, 0, 5, 255])
    expect(strFromU8(output['manifest.sii'])).toContain('compatible_versions[]: "1.60.*"')
    expect(strFromU8(output['manifest.sii'])).toContain('compatible_versions[]: "1.62.*"')
    expect(strFromU8(output['mod_description.txt'])).toBe('')
  })

  it('rejects a template whose checksum does not match', async () => {
    const template = zipSync({ 'manifest.sii': strToU8('safe') })
    const preset = makePreset('0'.repeat(64))

    await expect(buildArchive(preset, { driver: 'Alex' }, {
      fetcher: mockFetcher(template),
    })).rejects.toThrow('SHA-256 integrity check')
  })

  it('rejects unsafe entries before selecting files', async () => {
    const template = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"'),
      '../escape.sii': strToU8('unsafe'),
    })
    const preset = makePreset(await sha256(template))

    await expect(buildArchive(preset, { driver: 'Alex' }, {
      fetcher: mockFetcher(template),
    })).rejects.toThrow('Unsafe archive path')
  })

  it('rejects case-insensitive duplicate paths and reports network failures', async () => {
    const duplicateTemplate = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"'),
      'Assets/data.sii': strToU8('first'),
      'assets/data.sii': strToU8('second'),
    })
    const duplicatePreset = makePreset(await sha256(duplicateTemplate))
    await expect(buildArchive(duplicatePreset, { driver: 'Alex' }, {
      fetcher: mockFetcher(duplicateTemplate),
    })).rejects.toThrow('duplicate path')

    const preset = makePreset('a'.repeat(64))
    await expect(buildArchive(preset, { driver: 'Alex' }, {
      fetcher: async () => {
        throw new TypeError('network unavailable')
      },
    })).rejects.toThrow('Could not download template')
  })

  it('rejects malformed or incomplete template ZIPs', async () => {
    const malformed = strToU8('not a zip')
    const preset = makePreset(await sha256(malformed))

    await expect(buildArchive(preset, { driver: 'Alex' }, {
      fetcher: mockFetcher(malformed),
    })).rejects.toThrow()
  })

  it('includes files unconditionally or by explicit setting conditions', async () => {
    const template = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"'),
      'mod_icon.jpg': new Uint8Array([1, 2, 3]),
      'def/always.sii': strToU8('always'),
      'def/conditional.sii': strToU8('conditional'),
    })
    const preset = makePreset(await sha256(template))
    preset.files = []
    preset.inclusions = [
      { templateId: 'base', mode: 'files', paths: ['def/always.sii'] },
      {
        templateId: 'base',
        mode: 'files',
        paths: ['def/conditional.sii'],
        when: { fieldId: 'driver', equals: 'Mila' },
      },
    ]
    const outputFor = async (driver: string) => unzipSync(await buildArchive(
      preset,
      { driver },
      { fetcher: mockFetcher(template) },
    ))

    expect(Object.keys(await outputFor('Mila'))).toContain('def/always.sii')
    expect(Object.keys(await outputFor('Mila'))).toContain('def/conditional.sii')
    expect(Object.keys(await outputFor('Alex'))).toContain('def/always.sii')
    expect(Object.keys(await outputFor('Alex'))).not.toContain('def/conditional.sii')
  })

  it('includes all archive files while skipping incoming duplicate output paths', async () => {
    const template = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"'),
      'mod_icon.jpg': new Uint8Array([4, 5, 6]),
      'def/duplicate.sii': strToU8('from archive'),
      'def/other.sii': strToU8('included by all mode'),
    })
    const preset = makePreset(await sha256(template))
    preset.files = [{
      templateId: 'base',
      sourcePath: 'manifest.sii',
      outputPath: 'def/duplicate.sii',
      replacements: [{ token: '{{driver}}', fieldId: 'driver' }],
    }]
    preset.inclusions = [{ templateId: 'base', mode: 'all' }]
    const output = unzipSync(await buildArchive(
      preset,
      { driver: 'Mila' },
      { fetcher: mockFetcher(template) },
    ))

    expect(strFromU8(output['def/duplicate.sii'])).toBe('driver: "Mila"')
    expect(strFromU8(output['def/other.sii'])).toBe('included by all mode')
  })

  it('uses includeUnchanged on each inclusion and compares final bytes with the source', async () => {
    const path = 'ui/test.sii'
    const source = '\uFEFFui::test : target.block {\n  number: 10\n}\n'
    const template = zipSync({
      'mod_icon.jpg': new Uint8Array([1, 2, 3]),
      [path]: strToU8(source),
      'def/untouched.sii': strToU8('kept by default'),
      'def/omitted.sii': strToU8('omitted by the all inclusion'),
    })
    const preset = makePreset(await sha256(template))
    preset.files = []
    preset.inclusions = [{
      templateId: 'base',
      mode: 'all',
      includeUnchanged: false,
      parameterEdits: [{
        path,
        params: [
          { block: 'does.not.exist', params: [
            { key: 'unused', value: '1', when: { fieldId: 'driver', equals: 'Nobody' } },
          ] },
          { block: 'target.block', params: [
            { key: 'number', value: '10' },
          ] },
        ],
      }],
    }, {
      templateId: 'base',
      mode: 'files',
      paths: ['def/untouched.sii'],
    }]
    const nextInclusion = (value: string): NonNullable<Preset['inclusions']>[number] => ({
      templateId: 'base',
      mode: 'files',
      includeUnchanged: false,
      paths: [path],
      parameterEdits: [{ path, params: [{ block: 'target.block', params: [{ key: 'number', value }] }] }],
    })
    const output = async () => unzipSync(await buildArchive(preset, {}, { fetcher: mockFetcher(template) }))

    const unchanged = await output()
    expect(unchanged[path]).toBeUndefined()
    expect(unchanged['def/omitted.sii']).toBeUndefined()
    expect(strFromU8(unchanged['def/untouched.sii'])).toBe('kept by default')

    preset.inclusions.push(nextInclusion('11'))
    expect((await output())[path]).toEqual(strToU8(source.replace('10', '11')))

    preset.inclusions.push(nextInclusion('10'))
    expect((await output())[path]).toBeUndefined()

    preset.inclusions.push({ templateId: 'base', mode: 'files', paths: [path] })
    expect((await output())[path]).toEqual(strToU8(source))
  })

  it('keeps the first active inclusion source and applies later edits in inclusion order', async () => {
    const basePath = 'def/map.sii'
    const otherPath = 'def/Map.sii'
    const mapData = (origin: string, value: number) =>
      `SiiNunit\n{\nmap_data : .map.data {\n  value: ${value}\n  origin: "${origin}"\n}\n}\n`
    const base = zipSync({
      'mod_icon.jpg': new Uint8Array([1, 2, 3]),
      [basePath]: strToU8(mapData('base', 100)),
    })
    const other = zipSync({ [otherPath]: strToU8(mapData('other', 10)) })
    const preset = makePreset(await sha256(base))
    preset.files = []
    preset.templates.push({ id: 'other', url: '/other.zip', sha256: await sha256(other) })
    const edits = (path: string, expression: string) => [{
      path,
      params: [{ block: '.map.data', params: [{ key: 'value', expression }] }],
    }]
    preset.inclusions = [
      {
        templateId: 'other',
        mode: 'files',
        paths: [otherPath],
        when: { fieldId: 'driver', equals: 'Mila' },
        parameterEdits: edits(otherPath, 'value + 3'),
      },
      {
        templateId: 'base',
        mode: 'all',
        parameterEdits: edits(basePath, 'value * 2'),
      },
      {
        templateId: 'other',
        mode: 'files',
        paths: [otherPath],
        parameterEdits: edits(otherPath, 'value - 1'),
      },
    ]

    const outputFor = async (driver: string) => unzipSync(await buildArchive(preset, { driver }, {
      fetcher: async (url) => new Response(asArrayBuffer(url === '/other.zip' ? other : base)),
    }))

    const withFirstInclusion = await outputFor('Mila')
    expect(strFromU8(withFirstInclusion[otherPath])).toBe(mapData('other', 25))
    expect(withFirstInclusion[basePath]).toBeUndefined()

    const withoutFirstInclusion = await outputFor('Alex')
    expect(strFromU8(withoutFirstInclusion[basePath])).toBe(mapData('base', 199))
    expect(withoutFirstInclusion[otherPath]).toBeUndefined()
  })

  it('fetches only active templates once and copies the icon only from its explicit source', async () => {
    const officialIcon = new Uint8Array([9, 8, 7])
    const decoyIcon = new Uint8Array([1, 2, 3])
    const baseTemplate = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"'),
      'icons/official.jpg': officialIcon,
    })
    const activeTemplate = zipSync({
      'def/one.sii': strToU8('one'),
      'def/two.sii': strToU8('two'),
      'def/conditional.sii': strToU8('active'),
      'mod_icon.jpg': decoyIcon,
    })
    const inactiveTemplate = zipSync({ 'def/inactive.sii': strToU8('inactive') })
    const unusedTemplate = zipSync({ 'def/unused.sii': strToU8('unused') })
    const preset = makePreset(await sha256(baseTemplate))
    preset.iconSource = { templateId: 'base', path: 'icons/official.jpg' }
    preset.templates.push(
      { id: 'active', url: '/active.zip', sha256: await sha256(activeTemplate) },
      { id: 'inactive', url: '/inactive.zip', sha256: await sha256(inactiveTemplate) },
      { id: 'unused', url: '/unused.zip', sha256: await sha256(unusedTemplate) },
    )
    preset.files.push(
      {
        templateId: 'active',
        sourcePath: 'def/one.sii',
        outputPath: 'def/one.sii',
      },
      {
        templateId: 'active',
        sourcePath: 'def/two.sii',
        outputPath: 'def/two.sii',
      },
    )
    preset.inclusions = [{
      templateId: 'active',
      mode: 'all',
      when: { fieldId: 'driver', equals: 'Alex' },
    }, {
      templateId: 'inactive',
      mode: 'files',
      paths: ['def/inactive.sii'],
      when: { fieldId: 'driver', equals: 'Nobody' },
    }]
    const fetchCounts = new Map<string, number>()
    const templates = new Map([
      ['/templates/base.zip', baseTemplate],
      ['/active.zip', activeTemplate],
      ['/inactive.zip', inactiveTemplate],
      ['/unused.zip', unusedTemplate],
    ])
    const output = unzipSync(await buildArchive(
      preset,
      { driver: 'Alex' },
      {
        fetcher: async (url) => {
          fetchCounts.set(url, (fetchCounts.get(url) ?? 0) + 1)
          const bytes = templates.get(url)
          if (!bytes) return new Response(null, { status: 404 })
          return new Response(asArrayBuffer(bytes), { status: 200 })
        },
      },
    ))

    expect([...fetchCounts.entries()]).toEqual([
      ['/templates/base.zip', 1],
      ['/active.zip', 1],
    ])
    expect(strFromU8(output['def/one.sii'])).toBe('one')
    expect(strFromU8(output['def/two.sii'])).toBe('two')
    expect(strFromU8(output['def/conditional.sii'])).toBe('active')
    expect(Array.from(output['mod_icon.jpg'])).toEqual(Array.from(officialIcon))
    expect(output['def/inactive.sii']).toBeUndefined()
    expect(output['def/unused.sii']).toBeUndefined()
  })

  it('does not accept an icon found in a non-source template', async () => {
    const sourceTemplate = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"'),
    })
    const otherTemplate = zipSync({
      'mod_icon.jpg': new Uint8Array([1]),
    })
    const preset = makePreset(await sha256(sourceTemplate))
    preset.iconSource = { templateId: 'base', path: 'icons/missing.jpg' }
    preset.templates.push({
      id: 'other',
      url: '/other.zip',
      sha256: await sha256(otherTemplate),
    })
    preset.inclusions = [{ templateId: 'other', mode: 'all' }]
    const fetcher: typeof fetch = async (url) => new Response(
      asArrayBuffer(url === '/other.zip' ? otherTemplate : sourceTemplate),
      { status: 200 },
    )

    await expect(buildArchive(
      preset,
      { driver: 'Alex' },
      { fetcher },
    )).rejects.toThrow('missing configured icon source: icons/missing.jpg')
  })

  it('fetches a standalone icon source even when its template has no other active rules', async () => {
    const iconBytes = new Uint8Array([6, 5, 4])
    const iconTemplate = zipSync({ 'icons/source.jpg': iconBytes })
    const unusedTemplate = zipSync({ 'not-used.sii': strToU8('unused') })
    const baseTemplate = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"'),
      'mod_icon.jpg': new Uint8Array([0]),
    })
    const preset = makePreset(await sha256(baseTemplate))
    preset.files = []
    preset.iconSource = { templateId: 'icon-source', path: 'icons/source.jpg' }
    preset.templates.push(
      { id: 'icon-source', url: '/icon.zip', sha256: await sha256(iconTemplate) },
      { id: 'unused', url: '/unused.zip', sha256: await sha256(unusedTemplate) },
    )
    const fetched: string[] = []
    const templates = new Map([
      ['/templates/base.zip', baseTemplate],
      ['/icon.zip', iconTemplate],
      ['/unused.zip', unusedTemplate],
    ])
    const output = unzipSync(await buildArchive(
      preset,
      { driver: 'Alex' },
      {
        fetcher: async (url) => {
          fetched.push(url)
          const bytes = templates.get(url)
          if (!bytes) return new Response(null, { status: 404 })
          return new Response(asArrayBuffer(bytes), { status: 200 })
        },
      },
    ))

    expect(fetched).toEqual(['/icon.zip'])
    expect(Array.from(output['mod_icon.jpg'])).toEqual(Array.from(iconBytes))
  })

  it('edits a parameter key without changing the prior value, inline comment, or line ending', async () => {
    const original =
      'ui::test : target.block {\r\n  ui_map_camera_min: (1, 2)   # retain this comment\r\n  next: value\r\n}\r\n'
    const template = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"'),
      'mod_icon.jpg': new Uint8Array([7]),
      'def/map_data.sii': strToU8(original),
    })
    const preset = makePreset(await sha256(template))
    preset.files = []
    preset.inclusions = [{
      templateId: 'base',
      mode: 'files',
      paths: ['def/map_data.sii'],
      parameterEdits: [{
        path: 'def/map_data.sii',
        params: [{
          block: 'target.block',
          params: [{
            key: 'ui_map_camera_min',
            expression: '(-198000000) - 31000000',
          }],
        }],
      }],
    }]
    const output = unzipSync(await buildArchive(
      preset,
      { driver: 'Alex' },
      { fetcher: mockFetcher(template) },
    ))

    expect(strFromU8(output['def/map_data.sii'])).toBe(
      'ui::test : target.block {\r\n  ui_map_camera_min: -229000000   # retain this comment\r\n  next: value\r\n}\r\n',
    )
  })

  it.each([
    ['missing', 'other: value\n', 'missing parameter ui_map_camera_min'],
    [
      'duplicated',
      'ui_map_camera_min: 1\nui_map_camera_min: 3\n',
      'duplicate parameter ui_map_camera_min',
    ],
  ])('fails clearly when a parameter key is %s', async (_case, mapData, message) => {
    const source = `ui::test : target.block {\n${mapData}}\n`
    const template = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"'),
      'mod_icon.jpg': new Uint8Array([7]),
      'def/map_data.sii': strToU8(source),
    })
    const preset = makePreset(await sha256(template))
    preset.files = []
    preset.inclusions = [{
      templateId: 'base',
      mode: 'files',
      paths: ['def/map_data.sii'],
      parameterEdits: [{
        path: 'def/map_data.sii',
        params: [{
          block: 'target.block',
          params: [{ key: 'ui_map_camera_min', expression: '1 + 2' }],
        }],
      }],
    }]

    await expect(buildArchive(
      preset,
      { driver: 'Alex' },
      { fetcher: mockFetcher(template) },
    )).rejects.toThrow(message)
  })

  it.each([
    ['missing', 'ui::test : other.block {\n  value: 1\n}\n', 'missing block target.block'],
    [
      'duplicated',
      'ui::test : target.block {\n  value: 1\n}\nui::test : target.block {\n  value: 2\n}\n',
      'duplicate block target.block',
    ],
  ])('fails clearly when the target block is %s', async (_case, contents, message) => {
    const template = zipSync({
      'manifest.sii': strToU8('driver: "{{driver}}"'),
      'mod_icon.jpg': new Uint8Array([7]),
      'def/map_data.sii': strToU8(contents),
    })
    const preset = makePreset(await sha256(template))
    preset.files = []
    preset.inclusions = [{
      templateId: 'base',
      mode: 'files',
      paths: ['def/map_data.sii'],
      parameterEdits: [{
        path: 'def/map_data.sii',
        params: [{
          block: 'target.block',
          params: [{ key: 'value', expression: '1 + 2' }],
        }],
      }],
    }]

    await expect(buildArchive(
      preset,
      { driver: 'Alex' },
      { fetcher: mockFetcher(template) },
    )).rejects.toThrow(message)
  })
})
