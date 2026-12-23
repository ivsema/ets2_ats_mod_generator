import { readFileSync } from 'node:fs'
import { strFromU8, unzipSync } from 'fflate'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { buildArchive, createIconPreview } from '../src/lib/archive'
import { planIcon } from '../src/lib/icon'
import { initialPresetSettings } from '../src/lib/preset'
import preset from '../src/presets/ATS-Background-Map.preset'
import ets2 from '../src/presets/ETS2-Background-Map.preset'
import fixturePreset from './fixtures/first-template.preset'

beforeAll(() => {
  vi.stubGlobal('document', {
    createElement: () => createCanvas(276, 162),
    fonts: { load: async () => [] },
  })
  vi.stubGlobal('createImageBitmap', async (blob: Blob) =>
    Object.assign(await loadImage(Buffer.from(await blob.arrayBuffer())), { close() {} }))
})

afterAll(() => vi.unstubAllGlobals())

it.each([preset, ets2])('renders matching preview and archived icons for $id', async game => {
  const preview = createIconPreview(game, async url => new Response(readFileSync('public' + url)))
  for (const resolution of [undefined, '21x9']) {
    for (const zoom of [false, true]) {
      for (const explored of [false, true]) {
        const settings = {
          ...initialPresetSettings(game),
          'fullscreen-map': !!resolution, 'monitor-resolution': resolution ?? '',
          'order-map-zoom': zoom, 'order-explored-roads': explored,
        }
        const jpeg = await preview(settings)
        const files = await buildMod(resolution, game, zoom, explored)
        expect(files[game.metadata.icon]).toEqual(jpeg)
        expect(Object.keys(files).some(path => path.endsWith('.png'))).toBe(false)
        const image = await loadImage(Buffer.from(jpeg))
        expect([image.width, image.height]).toEqual([276, 162])
      }
    }
  }
})

it.each([['21x9', '21:9'], ['7x3', '21:9'], ['1920x1080', '16:9'], ['5120x1440', '32:9']])(
  'labels fullscreen icons at %s', (resolution, text) => {
    const iconPreset = {
      ...fixturePreset,
      iconSource: {
        ...fixturePreset.iconSource,
        layers: [{
          kind: 'text' as const,
          text: '{aspect:monitor-resolution}',
          when: { fieldId: 'fullscreen-map', equals: true },
        }],
      },
    }
    const settings = { 'fullscreen-map': true, 'monitor-resolution': resolution }
    expect(planIcon(iconPreset, settings, {}, '').layers).toContainEqual(expect.objectContaining({ kind: 'text', text }))
    expect(planIcon(iconPreset, { ...settings, 'fullscreen-map': false }, {}, '').layers).toEqual([])
  },
)

async function buildMod(resolution?: string, configuredPreset = preset, zoom = false, explored = false) {
  const settings = initialPresetSettings(configuredPreset)
  settings['order-map-zoom'] = zoom
  settings['order-explored-roads'] = explored
  if (resolution) {
    settings['fullscreen-map'] = true
    settings['monitor-resolution'] = resolution
  }
  const bytes = await buildArchive(configuredPreset, settings, {
    fetcher: async (url) => new Response(readFileSync('public' + url)),
  })
  return unzipSync(bytes)
}

async function buildUi(resolution?: string, configuredPreset = preset) {
  const files = await buildMod(resolution, configuredPreset)
  return Object.fromEntries(Object.entries(files).filter(([name]) => name.startsWith('ui/')))
}

it.each([undefined, '2560x1440'])('only uses the job map config with zoom at %s', async (resolution) => {
  const stock = await buildMod(resolution)
  const zoom = await buildMod(resolution, preset, true)
  const path = 'def/job_map_config.sii'
  expect(stock[path]).toBeUndefined()
  expect(strFromU8(stock['ui/map_view.sii'])).toContain('map_config_path: ""')
  const map = blocks(zoom['ui/map_view.sii']).get('_nameless.21e9.bce8')
  expect(map).toContain('zoom_allowed: true')
  expect(map).toContain('map_config_path: "/def/job_map_config.sii"')
  const source = preset.templates.find(({ id }) => id === 'job-map')!
  expect(zoom[path]).toEqual(unzipSync(readFileSync('public' + source.url))[path])
  expect(zoom['def/map_data.sii']).toEqual(stock['def/map_data.sii'])
})

it.each([false, true])('switches road colors independently of zoom (%s)', async (zoom) => {
  const colors = async (explored: boolean) => {
    const files = await buildMod(undefined, preset, zoom, explored)
    const map = strFromU8(files['def/map_data.sii'])
    return {
      road: map.match(/\bjob_road_color:\s*(\w+)/)![1],
      discovered: map.match(/\bjob_road_discovered_color:\s*(\w+)/)![1],
    }
  }
  const plain = await colors(false)
  const highlighted = await colors(true)
  expect(highlighted.road).toBe(plain.road)
  expect(highlighted.discovered).not.toBe(plain.discovered)
})

it('hides country names on the driver map with fullscreen disabled', async () => {
  const driverMap = 'ui/company_manager/driver_map.sii'
  const withCountryNameSetting = (value: boolean) => ({
    ...preset,
    computedParameters: preset.computedParameters!.map((parameter) =>
      parameter.name === 'hide_country_names' ? { name: parameter.name, value } : parameter,
    ),
  })
  const ui = await buildUi(undefined, withCountryNameSetting(true))
  expect(ui[driverMap]).toBeDefined()
  expect(blocks(ui[driverMap]).get('_nameless.008a607d2')).toMatch(/\bshow_country_names:\s*false\b/)
  expect((await buildUi(undefined, withCountryNameSetting(false)))[driverMap]).toBeUndefined()
})

const shared = unzipSync(readFileSync('public/templates/common-fullscreen.zip'))
const cars = unzipSync(readFileSync('public/templates/ats-fullscreen.zip'))
const buses = unzipSync(readFileSync('public/templates/ets2-fullscreen.zip'))

it('includes the map data for both games without fullscreen', async () => {
  const atsFiles = await buildMod()
  const etsFiles = await buildMod(undefined, ets2)
  expect(atsFiles['def/map_data.sii']).toBeDefined()
  expect(etsFiles['def/map_data.sii']).toBeDefined()
  expect(etsFiles['ui/bus_job.sii']).toBeUndefined()
})

function blocks(bytes: Uint8Array) {
  const pattern = /^[ \t]*[\w:]+[ \t]*:[ \t]*([\w.-]+)[ \t]*\{([^{}]*)\}/gm
  return new Map([...strFromU8(bytes).matchAll(pattern)].map(([, id, body]) => [id, body]))
}

it.each([preset, ets2])('keeps generated UI child links consistent for $id', async (game) => {
  const ui = await buildUi('1920x1080', game)
  expect(Object.keys(ui).length).toBeGreaterThan(0)
  for (const [path, bytes] of Object.entries(ui)) {
    const result = blocks(bytes)
    for (const [id, body] of result) {
      const children = [...body.matchAll(/^\s*my_children\[(\d+)\]:\s*(\S+)/gm)]
      const count = Number(body.match(/^\s*my_children:\s*(\d+)/m)?.[1] ?? 0)
      expect(children, path + ' ' + id).toHaveLength(count)
      for (const [, , child] of children) {
        expect(result.get(child), path + ' ' + child).toContain('my_parent: ' + id)
      }
    }
  }
})

it.each([
  { game: preset, own: cars, other: buses },
  { game: ets2, own: buses, other: cars },
])('uses only the game-specific menus for $game.id in fullscreen', async ({ game, own, other }) => {
  const normal = await buildUi(undefined, game)
  const fullscreen = await buildUi('1920x1080', game)
  for (const path of Object.keys(own)) {
    expect(normal[path]).toBeUndefined()
    expect(fullscreen[path]).toBeDefined()
  }
  for (const path of Object.keys(other)) {
    if (!(path in own) && !(path in shared)) expect(fullscreen[path]).toBeUndefined()
  }
})

it('preserves horizontal coordinates in the desktop menu bar', async () => {
  const ui = await buildUi('1920x1080')
  const desktop = blocks(ui['ui/desktop.sii']).get('_nameless.16b.8300')!
  const original = blocks(shared['ui/desktop.sii']).get('_nameless.16b.8300')!
  const horizontal = /(?:coords|area)_[lr]: .+/g
  expect(desktop.match(horizontal)).toEqual(original.match(horizontal))
})

it('widens fullscreen maps and job menus as the aspect ratio grows', async () => {
  const standard = await buildUi('1440x900')
  const wide = await buildUi('21x9')
  function width(bytes: Uint8Array, blockId: string) {
    const body = blocks(bytes).get(blockId)!
    const left = Number(body.match(/\bcoords_l:\s*(-?\d+)/)![1])
    const right = Number(body.match(/\bcoords_r:\s*(-?\d+)/)![1])
    return right - left
  }
  for (const [path, blockId] of [
    ['ui/world_map_map.sii', '_nameless.2115.bea0'],
    ['ui/car_quick_job.sii', '_nameless.008100db1'],
    ['ui/car_dispatch_job.sii', '_nameless.008100db1'],
  ]) {
    expect(width(wide[path], blockId), path).toBeGreaterThan(width(standard[path], blockId))
  }
})
