export const MAX_DIMENSION_DIGITS = 6
const maxDimension = 10 ** MAX_DIMENSION_DIGITS - 1
const resolutionPattern = new RegExp(`^\\d{1,${MAX_DIMENSION_DIGITS}}x\\d{1,${MAX_DIMENSION_DIGITS}}$`)

export function parseResolution(value: unknown): [width: number, height: number] | null {
  if (typeof value !== 'string' || !resolutionPattern.test(value)) return null
  const [width, height] = value.split('x').map(Number)
  if (width < 1 || height < 1 || width > maxDimension || height > maxDimension) return null
  return [width, height]
}
