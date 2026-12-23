import { describe, expect, it } from 'vitest'
import { toggleOrderMenuOption } from '../src/lib/template-options'

describe('order-menu checkbox selection', () => {
  it('allows neither checkbox or exactly one checkbox to be selected', () => {
    expect(toggleOrderMenuOption(null, 'zoom')).toBe('zoom')
    expect(toggleOrderMenuOption('zoom', 'explored-roads')).toBe('explored-roads')
    expect(toggleOrderMenuOption('explored-roads', 'zoom')).toBe('zoom')
    expect(toggleOrderMenuOption('zoom', 'zoom')).toBeNull()
    expect(toggleOrderMenuOption('explored-roads', 'explored-roads')).toBeNull()
  })
})
