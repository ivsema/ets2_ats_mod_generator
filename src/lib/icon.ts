import { matchesPresetCondition } from './computed-parameters'
import { detectAspectRatio } from './detect-resolution'
import type { ComputedValue, IconImage, IconText, Preset, PresetSettings } from './preset'

const width = 276
const height = 162
const scale = 4

export type IconAssets = Map<string, Map<string, Uint8Array>>

export function planIcon(preset: Preset, settings: PresetSettings, globals: Record<string, ComputedValue>, code: string) {
  const { iconSource: source, metadata } = preset
  const tokens: Record<string, string> = {
    author: metadata.author,
    display_name: metadata.displayName,
    package_version: metadata.packageVersion,
    config_code: code,
  }
  for (const [key, value] of Object.entries(settings)) tokens['field:' + key] = String(value)
  for (const field of preset.fields) {
    if (field.kind !== 'resolution') continue
    const ratio = detectAspectRatio(String(settings[field.id]))
    tokens['aspect:' + field.id] = ratio === '7x3' ? '21:9' : ratio?.replace('x', ':') ?? ''
  }
  for (const [key, value] of Object.entries(globals)) tokens['parameter:' + key] = String(value)

  const paths = new Map<string, Set<string>>()
  const reserved = new Map<string, Set<string>>()
  function register(image: { templateId?: string; path: string }, active: boolean) {
    const id = image.templateId ?? source.templateId
    if (!reserved.has(id)) reserved.set(id, new Set())
    reserved.get(id)!.add(image.path.toLocaleLowerCase('en-US'))
    if (!active) return
    if (!paths.has(id)) paths.set(id, new Set())
    paths.get(id)!.add(image.path)
  }
  register(source, true)
  const layers: (IconImage | IconText)[] = []
  for (const layer of source.layers ?? []) {
    const active = matchesPresetCondition(layer.when, settings, globals)
    if (layer.kind === 'image') register(layer, active)
    if (!active) continue
    if (layer.kind === 'image') {
      layers.push(layer)
    } else {
      const text = (layer.text ?? '').replace(/\{([^{}]*)\}/g, (_, key) => tokens[key] ?? '')
      layers.push({ ...layer, text: text + (layer.appendField ? tokens['field:' + layer.appendField] ?? '' : '') })
    }
  }
  return { source, paths, reserved, layers }
}

type IconPlan = ReturnType<typeof planIcon>

function canvas(factor: number) {
  const element = document.createElement('canvas')
  element.width = width * factor
  element.height = height * factor
  const ctx = element.getContext('2d')
  if (!ctx) throw new Error('Не удалось создать Canvas для иконки.')
  ctx.imageSmoothingQuality = 'high'
  ctx.scale(factor, factor)
  return ctx
}

async function drawImageLayer(ctx: CanvasRenderingContext2D, layer: IconImage, data: Uint8Array) {
  const { x = 0, y = 0, fit = 'contain' } = layer
  const image = await createImageBitmap(new Blob([data.slice()])).catch(() => {
    throw new Error(`Не удалось прочитать изображение ${layer.path}.`)
  })
  try {
    const ratio = image.width / image.height
    const full = layer.x === undefined && layer.y === undefined && layer.width === undefined && layer.height === undefined
    const w = layer.width ?? (full ? width : layer.height === undefined ? image.width : layer.height * ratio)
    const h = layer.height ?? (full ? height : w / ratio)
    if (full || fit === 'stretch') {
      ctx.drawImage(image, x, y, w, h)
      return
    }
    const factor = (fit === 'cover' ? Math.max : Math.min)(w / image.width, h / image.height)
    const dw = image.width * factor
    const dh = image.height * factor
    ctx.beginPath()
    ctx.rect(x, y, w, h)
    ctx.clip()
    ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  } finally {
    image.close()
  }
}

async function drawText(ctx: CanvasRenderingContext2D, layer: IconText) {
  const { text, x = 0, y = 0, maxWidth } = layer
  if (!text) return
  ctx.font = `${layer.fontWeight ?? 'normal'} ${layer.fontSize ?? 16}px ${layer.fontFamily ?? 'Arial'}, sans-serif`
  await document.fonts.load(ctx.font, text)
  ctx.textAlign = layer.align ?? 'left'
  ctx.textBaseline = layer.baseline ?? 'top'
  if (layer.strokeWidth) {
    ctx.strokeStyle = layer.strokeColor ?? '#000'
    ctx.lineWidth = layer.strokeWidth
    ctx.lineJoin = 'round'
    ctx.strokeText(text, x, y, maxWidth)
  }
  ctx.fillStyle = layer.color ?? '#fff'
  ctx.fillText(text, x, y, maxWidth)
}

export async function renderIcon(plan: IconPlan, assets: IconAssets): Promise<Uint8Array> {
  const { source, layers } = plan
  function bytes(image: { templateId?: string; path: string }) {
    const data = assets.get(image.templateId ?? source.templateId)?.get(image.path)
    if (!data) throw new Error(`Template ZIP is missing configured icon source: ${image.path}`)
    return data
  }
  if (!source.layers) return bytes(source)
  const ctx = canvas(scale)
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, width, height)
  await drawImageLayer(ctx, { kind: 'image', path: source.path }, bytes(source))
  for (const layer of layers) {
    ctx.save()
    ctx.globalAlpha = layer.opacity ?? 1
    if (layer.kind === 'image') await drawImageLayer(ctx, layer, bytes(layer))
    else await drawText(ctx, layer)
    ctx.restore()
  }
  const output = canvas(1)
  output.drawImage(ctx.canvas, 0, 0, width, height)
  const jpeg = await new Promise<Blob | null>(resolve =>
    output.canvas.toBlob(resolve, 'image/jpeg', source.quality ?? 0.95),
  )
  if (jpeg?.type !== 'image/jpeg') throw new Error('Не удалось сохранить иконку в JPEG.')
  return new Uint8Array(await jpeg.arrayBuffer())
}
