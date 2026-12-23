import { describe, expect, it } from 'vitest'
import { detectAspectRatio } from '../src/lib/detect-resolution'

describe('monitor aspect ratio', () => {
  it.each([
    [1920, 1080, '16x9'],
    [1536, 864, '16x9'],
    [3840, 2160, '16x9'],
    [3440, 1440, '43x18'],
    [1080, 1920, '9x16'],
    [1200, 1200, '1x1'],
    [1366, 768, '683x384'],
  ])('reduces %i by %i without changing the ratio', (width, height, expected) => {
    expect(detectAspectRatio(`${width}x${height}`)).toBe(expected)
  })

  it.each(['0x0', '1920x', 'x1080', ''])('ignores invalid or incomplete input %s', (value) => {
    expect(detectAspectRatio(value)).toBeNull()
  })
})
