import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { strFromU8, unzipSync } from 'fflate'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import { buildArchive, createIconPreview } from '../src/lib/archive'
import { planIcon } from '../src/lib/icon'
import { initialPresetSettings } from '../src/lib/preset'
import preset from '../src/presets/ATS-Background-Map.preset'
import ets2 from '../src/presets/ETS2-Background-Map.preset'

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
        expect(files['mod_icon.jpg']).toEqual(jpeg)
        expect(Object.keys(files).some(path => path.endsWith('.png'))).toBe(false)
        const image = await loadImage(Buffer.from(jpeg))
        expect([image.width, image.height]).toEqual([276, 162])
        const ctx = createCanvas(276, 162).getContext('2d')
        ctx.drawImage(image, 0, 0)
        const pixels = ctx.getImageData(0, 45, 276, 73).data
        let yellow = 0
        for (let i = 0; i < pixels.length; i += 4) {
          if (pixels[i] > 145 && pixels[i] - pixels[i + 2] > 45) yellow++
        }
        expect(yellow > 100).toBe(explored)
        const red = (x: number, y: number) => ctx.getImageData(x, y, 1, 1).data[0]
        expect(red(5, 80) < 30).toBe(!resolution)
        expect(red(53, 140) > 200).toBe(zoom)
        expect(red(140, 140) < 30).toBe(zoom || !!resolution)
      }
    }
  }
})

it.each([['21x9', '21:9'], ['7x3', '21:9'], ['1920x1080', '16:9'], ['5120x1440', '32:9']])(
  'labels fullscreen icons at %s', (resolution, text) => {
    const settings = { 'fullscreen-map': true, 'monitor-resolution': resolution }
    expect(planIcon(preset, settings, {}, '').layers).toContainEqual(expect.objectContaining({ kind: 'text', text }))
    expect(planIcon(preset, { ...settings, 'fullscreen-map': false }, {}, '').layers.some(l => l.kind === 'text')).toBe(false)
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
  const config = strFromU8(zoom[path])
  expect(config).toContain('ui_job_map_config : job.config')
  const flags = [...config.matchAll(/map_items_flags\[\]:\s*(\d+)/g)].map(([, n]) => Number(n))
  expect(flags).toEqual([...Array(7).fill(0x483403), 0x483402])
  expect(zoom['def/map_data.sii']).toEqual(stock['def/map_data.sii'])
})

it.each([false, true])('switches road colors independently of zoom (%s)', async (zoom) => {
  for (const explored of [false, true]) {
    const files = await buildMod(undefined, preset, zoom, explored)
    const map = strFromU8(files['def/map_data.sii'])
    expect(map).toMatch(/\bjob_road_color:\s*0xFF696969\b/)
    expect(map.match(/\bjob_road_discovered_color:\s*(\w+)/)?.[1]).toBe(explored ? '0xFF4CC6FF' : '0xFF696969')
  }
})

it('hides country names on the driver map with fullscreen disabled', async () => {
  const ui = await buildUi()
  const driverMap = 'ui/company_manager/driver_map.sii'
  expect(ui[driverMap]).toBeDefined()
  expect(blocks(ui[driverMap]).get('_nameless.008a607d2')).toMatch(/\bshow_country_names:\s*false\b/)
  const withoutCountryNameEdit = {
    ...preset,
    computedParameters: preset.computedParameters!.map((parameter) =>
      parameter.name === 'hide_country_names' ? { name: parameter.name, value: false } : parameter,
    ),
  }
  expect((await buildUi(undefined, withoutCountryNameEdit))[driverMap]).toBeUndefined()
})

const shared = unzipSync(readFileSync('public/templates/common-fullscreen.zip'))
const cars = unzipSync(readFileSync('public/templates/ats-fullscreen.zip'))
const buses = unzipSync(readFileSync('public/templates/ets2-fullscreen.zip'))
const template = { ...shared, ...cars, ...buses }

it('keeps game-specific menus separate from the shared originals', () => {
  expect(Object.keys(shared)).toHaveLength(33)
  expect(Object.keys(cars).sort()).toEqual([...roadTripMenus].sort())
  expect(Object.keys(buses)).toEqual(['ui/bus_job.sii'])
  expect(Object.keys(template)).toHaveLength(36)
  expect(createHash('sha256').update(buses['ui/bus_job.sii']).digest('hex'))
    .toBe('e315a5c88228df7b501a359d80529a5f55e1bb832ba50a3376bee7282f2519c1')
})

it('preserves the original map center for each game without fullscreen', async () => {
  const atsFiles = await buildMod()
  const etsFiles = await buildMod(undefined, ets2)
  expect(etsFiles['ui/bus_job.sii']).toBeUndefined()
  expect(strFromU8(atsFiles['def/map_data.sii'])).toMatch(/ui_map_center:\s*\(-1550.0, -1250.0\)/)
  expect(strFromU8(etsFiles['def/map_data.sii'])).toMatch(/ui_map_center:\s*\(-13500.0, -4950.0\)/)
})

function blocks(bytes: Uint8Array) {
  const pattern = /^[ \t]*[\w:]+[ \t]*:[ \t]*([\w.-]+)[ \t]*\{([^{}]*)\}/gm
  return new Map([...strFromU8(bytes).matchAll(pattern)].map(([, id, body]) => [id, body]))
}

it.each([preset, ets2])('preserves the template hierarchy for $id', async (game) => {
  const ui = await buildUi('1920x1080', game)
  const backgrounds = new Map([
    ['ui/real_estate.sii', '_nameless._.instruction.bg'],
    ['ui/recruitment_overview.sii', '_nameless._.title.2.bg'],
    ['ui/truck_dealer_overview.sii', '_nameless._.title.2.bg'],
  ])
  expect(Object.keys(ui).sort()).toEqual(Object.keys({ ...shared, ...(game === preset ? cars : buses) }).sort())
  expect(ui['ui/company_browser.sii']).toBeUndefined()
  expect(ui['ui/company_browser_map.sii']).toBeUndefined()
  for (const [path, bytes] of Object.entries(ui)) {
    const source = blocks(template[path])
    const result = blocks(bytes)
    const background = backgrounds.get(path)
    const expected = [...source.keys()]
    if (background) {
      expected.push(background)
      expect(result.get(background)).toContain('@@clr_bg_dark@@')
    }
    expect([...result.keys()].sort(), path).toEqual(expected.sort())
    for (const [id, body] of result) {
      const children = [...body.matchAll(/^\s*my_children\[(\d+)\]:\s*(\S+)/gm)]
      const count = Number(body.match(/^\s*my_children:\s*(\d+)/m)?.[1] ?? 0)
      expect(children, path + ' ' + id).toHaveLength(count)
      for (const [, index, child] of children) {
        expect(result.get(child), path + ' ' + child).toContain('my_parent: ' + id)
        if (child !== background) expect(source.get(id)).toContain('my_children[' + index + ']: ' + child)
      }
    }
    if (background) {
      const parent = result.get(background)?.match(/my_parent:\s*(\S+)/)?.[1]
      expect(result.get(parent!)).toContain(': ' + background)
    }
  }
})

// SHA-256 of the unmodified files from ATS 1.62 base_share.
const roadTripSources = {
  'ui/car_quick_job.sii': '36eb9138009970755a7c1513092eb0c56ea9a98aea8a73d5f8b94b733c837740',
  'ui/car_dispatch_job.sii': 'badf86d865412321821ba629d80fbb20a6c370aefc23ae7207b0161ec87c1424',
}
const roadTripMenus = Object.keys(roadTripSources)

it('keeps the original Road Trip menu files in the template', () => {
  for (const [path, digest] of Object.entries(roadTripSources)) {
    expect(createHash('sha256').update(template[path]).digest('hex'), path).toBe(digest)
  }
})

it('leaves the Road Trip menus to the game when fullscreen is off', async () => {
  const files = await buildMod(undefined, preset, true, true)
  for (const path of roadTripMenus) expect(files[path]).toBeUndefined()
})

it.each([
  ['1440x900', 0, 1440],
  ['2560x1440', -80, 1520],
  ['21x9', -330, 1770],
] as const)('fits Road Trip and bus menus to %s', async (resolution, left, right) => {
  const files = await buildMod(resolution, preset, true, true)
  const busFiles = await buildMod(resolution, ets2, true, true)
  for (const path of Object.keys(shared)) {
    expect(strFromU8(busFiles[path]), path).toBe(strFromU8(files[path]))
  }
  for (const path of [...roadTripMenus, 'ui/bus_job.sii']) {
    const menu = blocks(path === 'ui/bus_job.sii' ? busFiles[path] : files[path])
    const bounds = (id: string) => {
      const body = menu.get('_nameless.' + id)!
      const coords = [...body.matchAll(/\bcoords_([lrtb]):\s*(-?\d+)/g)]
      return Object.fromEntries(coords.map(([, k, v]) => [k, Number(v)]))
    }
    expect(bounds('008100db1')).toMatchObject({ l: left, r: right })
    expect(menu.get('_nameless.008100db39')).toContain('child_path: "/ui/map_view.sii"')
    const map = bounds('008100db39')
    const panel = bounds('008100db5')
    expect(map).toEqual({ l: left + 5, r: panel.l - 5, t: 855, b: 75 })
    expect(panel).toMatchObject({ l: right - 623, r: right - 5 })
    expect(bounds('_.search').r).toBe(panel.r)
    expect(bounds('_.p26').r).toBe(bounds('008100db9').r)
    if (path === 'ui/bus_job.sii') {
      expect(bounds('_.brand.top.button').l).toBe(left + 10)
      expect(bounds('_.job.type.filter.group').l).toBe(left + 142)
      expect(bounds('1b95.cf90').l).toBe(bounds('_.job.type.filter.group').l)
      expect(bounds('008100db28')).toEqual(bounds('_.ui.comp.list'))
      expect(bounds('_.trucktt').r).toBe(panel.l - 5)
      continue
    }
    expect(bounds('_.legend').r).toBeLessThan(bounds('008100db38').l)
    expect(bounds('_.car.job.top.button').l).toBe(bounds('_.car.job.group').l)
    if (path === 'ui/car_quick_job.sii') {
      expect(bounds('_.brand.top.button').l).toBe(left + 10)
      expect(bounds('_.brand.top.button').r).toBeLessThan(bounds('_.car.job.top.button').l)
    } else {
      expect(bounds('_.car.job.top.button').l).toBe(left + 10)
      expect(bounds('_.view.global.cargo.market.button').l).toBeGreaterThan(panel.l)
    }
  }
})

it('keeps native controls, price fields and the menu bar layout', async () => {
  const ui = await buildUi('1920x1080')
  const estate = strFromU8(ui['ui/real_estate.sii'])
  expect(estate).toContain('mid|@@re_size_small@@~~high|@@re_size_large@@')
  expect(estate).toContain('@@re_info_grg_slots@@<br>@@re_total@@')
  expect(strFromU8(ui['ui/real_estate_map.sii'])).toContain('window_handler: null')
  expect(strFromU8(ui['ui/garage_selection.sii'])).toContain('@@relocate_together@@')
  expect(strFromU8(ui['ui/company_job.sii'])).toContain('@@customize_job_offer@@')
  const desktop = blocks(ui['ui/desktop.sii']).get('_nameless.16b.8300')!
  const original = blocks(template['ui/desktop.sii']).get('_nameless.16b.8300')!
  const horizontal = /(?:coords|area)_[lr]: .+/g
  expect(desktop.match(horizontal)).toEqual(original.match(horizontal))
  expect(desktop).toContain('menu_horizontal_margin: 0')
})

it.each([
  ['1440x900', 0, 1440, 817],
  ['21x9', -330, 1770, 1147],
] as const)('adjusts the map and job panel at %s', async (resolution, left, right, panel) => {
  const ui = await buildUi(resolution)
  const jobs = blocks(ui['ui/company_job.sii'])
  const buttons = jobs.get('_nameless.26d.bc40')!
  expect(buttons).toContain('coords_l: ' + panel)
  expect(buttons).toContain('coords_r: ' + (right - 5))
  expect(jobs.get('_nameless.33c.f690')).toContain('coords_l: ' + panel)
  expect(jobs.get('_nameless.008103686')).toContain('coords_r: ' + (right - 5))
  const map = strFromU8(ui['ui/world_map_map.sii'])
  expect(map).toContain(`coords_l: ${left}`)
  expect(map).toContain(`area_r: ${right}`)
  expect(strFromU8(ui['ui/cargo_market.sii'])).toContain(`coords_l: ${panel}`)
})
