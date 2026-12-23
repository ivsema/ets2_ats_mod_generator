import { parseResolution } from './resolution'

export function detectAspectRatio(value: string): string | null {
  const dimensions = parseResolution(value)
  if (!dimensions) return null
  const [width, height] = dimensions
  let a = width
  let b = height
  while (b !== 0) {
    const remainder = a % b
    a = b
    b = remainder
  }
  return `${width / a}x${height / a}`
}
