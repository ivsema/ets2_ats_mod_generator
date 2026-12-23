import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { lockedFieldIds, readPresetLock } from '../src/lib/preset-lock'
import { validatePreset } from '../src/lib/preset'
import { createPresetUrl, createShareUrlFromCode, encodeSettingsCode } from '../src/lib/settings-code'
import preset from './fixtures/first-template.preset'

vi.mock('../src/lib/load-presets', async () => ({
  PRESETS: [(await import('./fixtures/first-template.preset')).default],
}))

const settings = { 'fullscreen-map': true, 'monitor-resolution': '2560x1440' }
const code = encodeSettingsCode(preset, settings)
const base = 'https://example.test/?preset=other&config_code=old&lock=5'

describe('preset link locks', () => {
  it.each([
    { level: 0, withCode: true, pinned: false, locked: false, resolutionLocked: false },
    { level: 1, withCode: false, pinned: true, locked: false, resolutionLocked: true },
    { level: 1, withCode: true, pinned: true, locked: true, resolutionLocked: false },
    { level: 2, withCode: true, pinned: true, locked: true, resolutionLocked: true },
  ])('renders level $level with code=$withCode', ({ level, withCode, pinned, locked, resolutionLocked }) => {
    const location = new URL(withCode
      ? createShareUrlFromCode(preset.id, code, base, level)
      : createPresetUrl(preset.id, base, level))
    vi.stubGlobal('location', location)
    vi.stubGlobal('window', { location })
    try {
      const html = renderToStaticMarkup(createElement(App))
      expect(/<select[^>]*id="preset"[^>]*disabled/.test(html)).toBe(pinned)
      expect(/<input[^>]*id="field-fullscreen-map"[^>]*disabled/.test(html)).toBe(locked)
      expect(/<button[^>]*disabled[^>]*>Ввести код/.test(html)).toBe(locked)
      expect(/<fieldset[^>]*disabled/.test(html)).toBe(resolutionLocked)
      expect(html).toContain('Собрать и скачать мод')
      expect(html).not.toMatch(/<button[^>]*disabled[^>]*>Собрать и скачать мод/)
      if (withCode) expect(html).toContain('value="2560"')
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('only pins the preset when sharing without settings', () => {
    const url = new URL(createPresetUrl(preset.id, base, 2))
    expect(url.searchParams.has('config_code')).toBe(false)
    expect(readPresetLock(url.searchParams)).toEqual({ level: 2, fieldLevel: 0 })
  })

  it.each(['', '0', '-1', '1.5', 'abc'])('ignores a missing or invalid level %s', (value) => {
    const url = new URL(createShareUrlFromCode(preset.id, code, base))
    if (value) url.searchParams.set('lock', value)
    expect(readPresetLock(url.searchParams)).toEqual({ level: 0, fieldLevel: 0 })
  })

  it('locks the test preset checkboxes first and resolution at level two', () => {
    const url = new URL(createShareUrlFromCode(preset.id, code, base, 1))
    const lock = readPresetLock(url.searchParams)
    expect(lock).toEqual({ level: 1, fieldLevel: 1 })
    expect(lockedFieldIds(preset, settings, lock.fieldLevel)).toEqual(
      new Set(['fullscreen-map', 'order-map-zoom', 'order-explored-roads']),
    )
    expect(lockedFieldIds(preset, settings, 2)).toEqual(new Set(preset.settingsCodeOrder))
    expect(lockedFieldIds(preset, settings, 0).size).toBe(0)
  })

  it('prevents a sibling checkbox from clearing a locked choice', () => {
    const custom = structuredClone(preset)
    const sibling = custom.fields.find((field) => field.id === 'order-map-zoom')!
    sibling.lockLevel = 2
    const locked = lockedFieldIds(custom, { 'order-explored-roads': true }, 1)
    expect(locked.has(sibling.id)).toBe(true)
    sibling.lockLevel = -1
    expect(() => validatePreset(custom)).toThrow('invalid')
  })
})
