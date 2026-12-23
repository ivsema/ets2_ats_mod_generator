import { strToU8, Unzip, UnzipInflate, zipSync } from 'fflate'
import { createModDescription, serializeManifest } from './metadata'
import { planIcon, renderIcon, type IconAssets } from './icon'
import { decodeSettingsCode, encodeSettingsCode } from './settings-code'
import { computeGlobalParameters, matchesPresetCondition, resolveNumericIdentifier } from './computed-parameters'
import { evaluateArithmeticExpression, parseNumericValue } from './expression'
import {
  ARCHIVE_LIMITS,
  validateArchivePath,
  validatePreset,
  validateSettings,
  type ComputedValue,
  type FileRule,
  type ParameterEditBlock,
  type ParameterEditValue,
  type Preset,
  type PresetSettings,
} from './preset'

export interface BuildProgress {
  message: string
  completed: number
  total: number
}

export interface BuildOptions {
  fetcher?: typeof fetch
  onProgress?: (progress: BuildProgress) => void
}

interface ArchiveReadResult {
  selectedFiles: Map<string, Uint8Array>
  entryCount: number
  uncompressedBytes: number
}

const fixedTimestamp = new Date(1980, 0, 1, 0, 0, 0)

function fail(message: string): never {
  throw new Error(message)
}

function concatChunks(chunks: Uint8Array[], length: number): Uint8Array {
  const result = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) {
    result.set(chunk, offset)
    offset += chunk.byteLength
  }
  return result
}

async function readResponseLimited(response: Response, maxBytes: number): Promise<Uint8Array> {
  const contentLength = response.headers.get('content-length')
  if (contentLength !== null && Number(contentLength) > maxBytes) {
    return fail('Template ZIP exceeds the compressed size limit.')
  }

  if (!response.body) {
    const bytes = new Uint8Array(await response.arrayBuffer())
    if (bytes.byteLength > maxBytes) {
      return fail('Template ZIP exceeds the compressed size limit.')
    }
    return bytes
  }

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let length = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      length += value.byteLength
      if (length > maxBytes) {
        await reader.cancel()
        return fail('Template ZIP exceeds the compressed size limit.')
      }
      chunks.push(value)
    }
  } finally {
    reader.releaseLock()
  }
  return concatChunks(chunks, length)
}

async function digestHex(bytes: Uint8Array): Promise<string> {
  const input = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(input).set(bytes)
  const digest = await crypto.subtle.digest('SHA-256', input)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function readArchive(
  bytes: Uint8Array,
  wantedRules: FileRule[],
  preservedPaths: string[],
  currentEntryCount: number,
  currentUncompressedBytes: number,
  additionalPaths: string[],
  includeAllFiles: boolean,
): Promise<ArchiveReadResult> {
  return new Promise((resolve, reject) => {
    const wantedByPath = new Map(wantedRules.map((rule) => [rule.sourcePath, rule]))
    const preservedPathSet = new Set(preservedPaths)
    const additionalPathSet = new Set(additionalPaths)
    const selectedFiles = new Map<string, Uint8Array>()
    const seenPaths = new Set<string>()
    let entryCount = 0
    let uncompressedBytes = 0
    let settled = false

    const rejectOnce = (error: Error) => {
      if (!settled) {
        settled = true
        reject(error)
      }
    }
    const resolveOnce = () => {
      if (!settled) {
        settled = true
        resolve({ selectedFiles, entryCount, uncompressedBytes })
      }
    }

    const unzip = new Unzip((file) => {
      if (settled) return
      try {
        entryCount += 1
        if (currentEntryCount + entryCount > ARCHIVE_LIMITS.maxFileCount) {
          fail('Template ZIP contains too many entries.')
        }

        const isDirectory = file.name.endsWith('/')
        const path = validateArchivePath(isDirectory ? file.name.slice(0, -1) : file.name)
        const pathKey = path.toLocaleLowerCase('en-US')
        if (seenPaths.has(pathKey)) {
          fail(`Template ZIP contains a duplicate path: ${path}`)
        }
        seenPaths.add(pathKey)

        if (file.compression !== 0 && file.compression !== 8) {
          fail(`Template ZIP uses an unsupported compression method: ${path}`)
        }
        const declaredSize = file.originalSize
        if (
          declaredSize === undefined ||
          !Number.isSafeInteger(declaredSize) ||
          declaredSize < 0
        ) {
          fail(`Template ZIP has an invalid size for ${path}.`)
        }
        if (declaredSize > ARCHIVE_LIMITS.maxFileBytes) {
          fail(`Template ZIP entry exceeds the per-file size limit: ${path}`)
        }
        uncompressedBytes += declaredSize
        if (
          currentUncompressedBytes + uncompressedBytes >
          ARCHIVE_LIMITS.maxTotalUncompressedBytes
        ) {
          fail('Template ZIP exceeds the total uncompressed size limit.')
        }
        if (isDirectory) {
          if (declaredSize !== 0) fail(`Directory entry is not empty: ${path}`)
          return
        }

        const rule = wantedByPath.get(path)
        if (!rule && !preservedPathSet.has(path) && !additionalPathSet.has(path) && !includeAllFiles) {
          return
        }

        const chunks: Uint8Array[] = []
        let actualSize = 0
        file.ondata = (error, chunk, final) => {
          if (settled) return
          if (error) {
            rejectOnce(new Error(`Could not read template entry ${path}.`))
            return
          }
          actualSize += chunk.byteLength
          if (actualSize > ARCHIVE_LIMITS.maxFileBytes) {
            file.terminate()
            rejectOnce(new Error(`Template ZIP entry exceeds the per-file size limit: ${path}`))
            return
          }
          chunks.push(chunk)
          if (final) {
            if (actualSize !== declaredSize) {
              rejectOnce(new Error(`Template ZIP entry has an inconsistent size: ${path}`))
              return
            }
            selectedFiles.set(path, concatChunks(chunks, actualSize))
          }
        }
        file.start()
      } catch (error) {
        rejectOnce(error instanceof Error ? error : new Error('Invalid template ZIP.'))
      }
    })

    unzip.register(UnzipInflate)
    try {
      unzip.push(bytes, true)
      const missingPath = [
        ...wantedRules.map((rule) => rule.sourcePath),
        ...additionalPaths,
      ].find((path) => !selectedFiles.has(path))
      if (missingPath) {
        rejectOnce(new Error(`Template ZIP is missing required file: ${missingPath}`))
        return
      }
      resolveOnce()
    } catch (error) {
      rejectOnce(error instanceof Error ? error : new Error('Invalid template ZIP.'))
    }
  })
}

function applyTextRules(
  bytes: Uint8Array,
  rule: FileRule,
  settings: PresetSettings,
): Uint8Array {
  if (!rule.replacements?.length) return bytes

  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return fail(`Template entry is not valid UTF-8: ${rule.sourcePath}`)
  }
  text = text.replace(/\r\n?/g, '\n')
  for (const replacement of rule.replacements) {
    const value = settings[replacement.fieldId]
    if (typeof value !== 'string') {
      return fail(`Text replacement field is not text: ${replacement.fieldId}`)
    }
    text = text.split(replacement.token).join(value)
  }
  return new TextEncoder().encode(text)
}

function applyParameterEdits(
  bytes: Uint8Array,
  path: string,
  edits: ParameterEditBlock[],
  preset: Preset,
  settings: PresetSettings,
  globals: Readonly<Record<string, ComputedValue>>,
): Uint8Array {
  const activeEdits: ParameterEditBlock[] = []
  for (const rule of edits) {
    if (rule.action === 'remove') {
      activeEdits.push(rule)
      continue
    }
    const params: ParameterEditValue[] = []
    for (const edit of rule.params) {
      if (!matchesPresetCondition(edit.when, settings, globals)) continue
      const choice = edit.switch
      if (choice === undefined) {
        params.push(edit)
        continue
      }
      const selector = choice.parameterName !== undefined
        ? globals[choice.parameterName]
        : settings[choice.fieldId]
      const result = choice.cases.find((branch) => branch.equals === selector) ?? choice.default
      // Skip unmatched keys before looking up blocks or insertion anchors.
      if (!result) continue
      const value = result.expression === undefined
        ? { value: result.value }
        : { expression: result.expression }
      params.push(edit.action === 'add'
        ? { key: edit.key, action: 'add', after: edit.after, ...value }
        : { key: edit.key, ...value })
    }
    if (params.length || rule.action === 'add' || rule.action === 'replace') {
      activeEdits.push({ ...rule, params })
    }
  }
  if (activeEdits.length === 0) return bytes

  let text: string
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return fail(`Template entry is not valid UTF-8: ${path}`)
  }

  const targets = new Set<string>()
  for (const rule of activeEdits) {
    for (const id of typeof rule.block === 'string' ? [rule.block] : rule.block) targets.add(id)
    if (rule.action === 'add') targets.add(rule.after)
  }
  const ranges = findNamedBlocks(text, targets)
  const changes: { start: number; end: number; value: string }[] = []
  const newline = text.includes('\r\n') ? '\r\n' : '\n'

  function requiredBlock(id: string): NamedBlockRange {
    const matches = ranges.get(id) ?? []
    if (!matches.length) return fail(`Template entry ${path} is missing block ${id}.`)
    if (matches.length > 1) return fail(`Template entry ${path} contains duplicate block ${id}.`)
    return matches[0]
  }

  for (const rule of activeEdits) {
    for (const id of typeof rule.block === 'string' ? [rule.block] : rule.block) {
      if (rule.action === 'remove') {
        const block = requiredBlock(id)
        changes.push({ start: block.start, end: block.closeBrace + 1, value: '' })
        continue
      }
      const block = rule.action === 'add' ? undefined : requiredBlock(id)
      const parameters = block ? getDirectBlockParameters(text, block) : new Map<string, BlockParameter[]>()
      const context = `Template entry ${path}, block ${id}`
      const localParameter = (name: string): number => {
        const values = parameters.get(name) ?? []
        if (!values.length) throw new Error(`Unknown local parameter ${name} in block ${id} of ${path}.`)
        if (values.length > 1) throw new Error(`Duplicate local parameter ${name} in block ${id} of ${path}.`)
        return parseNumericValue(values[0].value, `Local parameter ${name} in block ${id}`)
      }
      const render = (edit: ParameterEditValue): string => {
        if (edit.action === 'remove' || edit.switch !== undefined) return fail('Expected a resolved parameter.')
        if (edit.expression === undefined) return edit.value
        return String(evaluateArithmeticExpression(edit.expression, (identifier) =>
          resolveNumericIdentifier(preset, settings, globals, localParameter, identifier),
        ))
      }

      if (rule.action === 'add' || rule.action === 'replace') {
        if (!block && ranges.has(id)) return fail(`${context} already exists.`)
        const anchor = rule.action === 'add' ? requiredBlock(rule.after) : requiredBlock(id)
        const indent = anchor.indent
        const lines = [
          `${indent}${rule.type} : ${id} {`,
          ...rule.params.map((p) => `${indent} ${p.key}: ${render(p)}`),
          indent + '}',
        ]
        if (block) {
          changes.push({ start: block.start, end: block.closeBrace + 1, value: lines.join(newline) })
        } else {
          const pos = endOfLine(text, anchor.closeBrace)
          changes.push({ start: pos, end: pos, value: newline + newline + lines.join(newline) })
        }
        continue
      }

      const requiredKey = (key: string) => {
        const matches = parameters.get(key) ?? []
        if (!matches.length) return fail(`${context}, is missing parameter ${key}.`)
        if (matches.length > 1) return fail(`${context}, contains duplicate parameter ${key}.`)
        return matches[0]
      }
      for (const edit of rule.params) {
        if (edit.action === 'add') {
          if (parameters.has(edit.key)) return fail(`${context} already contains parameter ${edit.key}.`)
          const anchor = requiredKey(edit.after)
          const pos = endOfLine(text, anchor.valueEnd)
          const value = `${newline}${anchor.indent}${edit.key}: ${render(edit)}`
          changes.push({ start: pos, end: pos, value })
          continue
        }
        const match = requiredKey(edit.key)
        if (edit.action === 'remove') {
          // Consume the preceding line break so an insertion after this key still has an anchor.
          const start = match.start - (text[match.start - 2] === '\r' ? 2 : 1)
          changes.push({ start, end: endOfLine(text, match.valueEnd), value: '' })
        } else {
          changes.push({ start: match.valueStart, end: match.valueEnd, value: render(edit) })
        }
      }
    }
  }

  // All positions refer to the original text. Stable sorting keeps sibling insertions in preset order.
  const parts: string[] = []
  let cursor = 0
  for (const change of changes.sort((a, b) => a.start - b.start || a.end - b.end)) {
    if (change.start < cursor) return fail(`Overlapping SII edits in ${path}.`)
    parts.push(text.slice(cursor, change.start), change.value)
    cursor = change.end
  }
  parts.push(text.slice(cursor))
  const result = parts.join('')
  if (result === text) return bytes
  const bom = bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf ? '\uFEFF' : ''
  return new TextEncoder().encode(bom + result)
}

function endOfLine(text: string, start: number): number {
  const lf = text.indexOf('\n', start)
  if (lf < 0) return text.length
  return text[lf - 1] === '\r' ? lf - 1 : lf
}

interface NamedBlockRange {
  start: number
  indent: string
  openBrace: number
  closeBrace: number
}

interface BlockParameter {
  start: number
  indent: string
  value: string
  valueStart: number
  valueEnd: number
}

function findMatchingBrace(text: string, openBrace: number): number {
  let depth = 1
  let inString = false
  let inComment = false
  let escaped = false

  for (let index = openBrace + 1; index < text.length; index += 1) {
    const character = text[index]
    if (inComment) {
      if (character === '\n') inComment = false
      continue
    }
    if (inString) {
      if (escaped) escaped = false
      else if (character === '\\') escaped = true
      else if (character === '"') inString = false
      continue
    }
    if (character === '#') inComment = true
    else if (character === '"') inString = true
    else if (character === '{') depth += 1
    else if (character === '}') {
      depth -= 1
      if (depth === 0) return index
    }
  }
  throw new Error('SII block has an unmatched opening brace.')
}

function findNamedBlocks(
  text: string,
  blockIds: Set<string>,
): Map<string, NamedBlockRange[]> {
  const found = new Map<string, NamedBlockRange[]>()
  const header = /^[\t ]*[A-Za-z_][A-Za-z0-9_:]*[\t ]*:[\t ]*([A-Za-z0-9_.-]+)[\t ]*\{[\t ]*(?:#[^\r\n]*)?(?:\r?\n|$)/gm
  for (const match of text.matchAll(header)) {
    const id = match[1]
    if (!blockIds.has(id)) continue
    const openBrace = match.index + match[0].indexOf('{')
    const range: NamedBlockRange = {
      start: match.index,
      indent: match[0].match(/^[ \t]*/)?.[0] ?? '',
      openBrace,
      closeBrace: findMatchingBrace(text, openBrace),
    }
    const ranges = found.get(id) ?? []
    ranges.push(range)
    found.set(id, ranges)
  }
  return found
}

function getDirectBlockParameters(
  text: string,
  block: NamedBlockRange,
): Map<string, BlockParameter[]> {
  const parameters = new Map<string, BlockParameter[]>()
  let depth = 0
  let inString = false
  let escaped = false
  let lineStart = block.openBrace + 1

  while (lineStart < block.closeBrace) {
    let lineEnd = text.indexOf('\n', lineStart)
    if (lineEnd < 0 || lineEnd > block.closeBrace) lineEnd = block.closeBrace
    const lineWithoutNewline = text.slice(lineStart, lineEnd).replace(/\r$/, '')
    if (depth === 0 && !inString) {
      const parameterMatch =
        /^[\t ]*([A-Za-z_][A-Za-z0-9_]*(?:\[\d+\])?)[\t ]*:[\t ]*((?:"(?:\\.|[^"\\])*"|[^"#\r\n])*?)([\t ]*(?:#.*)?)$/.exec(
          lineWithoutNewline,
        )
      if (parameterMatch) {
        const key = parameterMatch[1]
        const colonOffset = parameterMatch[0].indexOf(':') + 1
        const leadingValueWhitespace =
          /^[\t ]*/.exec(parameterMatch[0].slice(colonOffset))?.[0].length ?? 0
        const startWithinLine = colonOffset + leadingValueWhitespace
        const valueStart = lineStart + startWithinLine
        const valueEnd = valueStart + parameterMatch[2].length
        const values = parameters.get(key) ?? []
        values.push({
          start: lineStart,
          indent: lineWithoutNewline.slice(0, lineWithoutNewline.indexOf(key)),
          value: parameterMatch[2],
          valueStart,
          valueEnd,
        })
        parameters.set(key, values)
      }
    }

    let inComment = false
    for (let index = lineStart; index < lineEnd; index += 1) {
      const character = text[index]
      if (inComment) continue
      if (inString) {
        if (escaped) escaped = false
        else if (character === '\\') escaped = true
        else if (character === '"') inString = false
      } else if (character === '#') {
        inComment = true
      } else if (character === '"') {
        inString = true
      } else if (character === '{') {
        depth += 1
      } else if (character === '}') {
        depth -= 1
      }
    }
    if (lineEnd === block.closeBrace) break
    lineStart = lineEnd + 1
  }
  return parameters
}

function hasOutputPath(outputFiles: Map<string, Uint8Array>, path: string): boolean {
  const key = path.toLocaleLowerCase('en-US')
  return [...outputFiles.keys()].some((existingPath) =>
    existingPath.toLocaleLowerCase('en-US') === key,
  )
}

export function resolveTemplateUrl(url: string, base = import.meta.env.BASE_URL): string {
  return url.startsWith('/templates/') ? base + url.slice(1) : url
}

async function downloadTemplate(template: Preset['templates'][number], fetcher: typeof fetch) {
  let response: Response
  try {
    response = await fetcher(resolveTemplateUrl(template.url))
  } catch {
    return fail(`Could not download template ${template.id}. Check the URL and CORS access.`)
  }
  if (!response.ok) {
    return fail(`Template ${template.id} returned HTTP ${response.status}.`)
  }

  const bytes = await readResponseLimited(response, ARCHIVE_LIMITS.maxCompressedBytes)
  if ((await digestHex(bytes)) !== template.sha256) {
    return fail(`Template ${template.id} failed its SHA-256 integrity check.`)
  }
  return bytes
}

// Keep verified image entries for the lifetime of one preset preview.
export function createIconPreview(preset: Preset, fetcher: typeof fetch = fetch) {
  const cache = new Map<string, Promise<ArchiveReadResult & { compressedBytes: number }>>()
  async function load(template: Preset['templates'][number]) {
    const bytes = await downloadTemplate(template, fetcher)
    const source = preset.iconSource
    const paths = template.id === source.templateId ? [source.path] : []
    for (const layer of source.layers ?? []) {
      if (layer.kind === 'image' && (layer.templateId ?? source.templateId) === template.id) paths.push(layer.path)
    }
    const archive = await readArchive(bytes, [], paths, 0, 0, [], false)
    return { ...archive, compressedBytes: bytes.length }
  }
  return async (raw: PresetSettings) => {
    validatePreset(preset)
    const settings = validateSettings(preset, raw)
    const plan = planIcon(preset, settings, computeGlobalParameters(preset, settings), encodeSettingsCode(preset, settings))
    const assets: IconAssets = new Map()
    let compressed = 0
    let entries = 0
    let expanded = 0
    for (const id of cache.keys()) {
      if (!plan.paths.has(id)) cache.delete(id)
    }
    for (const template of preset.templates) {
      if (!plan.paths.has(template.id)) continue
      const pending = cache.get(template.id) ?? load(template)
      cache.set(template.id, pending)
      const archive = await pending.catch(error => {
        if (cache.get(template.id) === pending) cache.delete(template.id)
        throw error
      })
      compressed += archive.compressedBytes
      entries += archive.entryCount
      expanded += archive.uncompressedBytes
      if (compressed > ARCHIVE_LIMITS.maxTotalCompressedBytes ||
          entries > ARCHIVE_LIMITS.maxFileCount || expanded > ARCHIVE_LIMITS.maxTotalUncompressedBytes) {
        cache.clear()
        return fail('Icon templates exceed archive limits.')
      }
      assets.set(template.id, archive.selectedFiles)
    }
    return renderIcon(plan, assets)
  }
}

export async function buildArchive(
  preset: Preset,
  rawSettings: PresetSettings,
  options: BuildOptions = {},
): Promise<Uint8Array> {
  validatePreset(preset)
  const settings = validateSettings(preset, rawSettings)
  const configCode = encodeSettingsCode(preset, settings)
  const globalParameters = computeGlobalParameters(preset, settings)
  const fetcher = options.fetcher ?? fetch
  const outputFiles = new Map<string, Uint8Array>()
  const activeInclusions = (preset.inclusions ?? []).filter((rule) =>
    matchesPresetCondition(rule.when, settings, globalParameters),
  )
  const icon = planIcon(preset, settings, globalParameters, configCode)
  const iconAssets: IconAssets = new Map()
  const requiredTemplateIds = new Set<string>([
    ...icon.paths.keys(),
    ...preset.files.map((rule) => rule.templateId),
    ...activeInclusions.map((rule) => rule.templateId),
  ])
  const requiredTemplates = preset.templates.filter((template) =>
    requiredTemplateIds.has(template.id),
  )
  const inclusionSources = new Map<string, Map<string, Uint8Array>>()
  let entryCount = 0
  let compressedBytes = 0
  let uncompressedBytes = 0

  for (let templateIndex = 0; templateIndex < requiredTemplates.length; templateIndex += 1) {
    const template = requiredTemplates[templateIndex]
    options.onProgress?.({
      message: `Downloading template ${templateIndex + 1} of ${requiredTemplates.length}`,
      completed: templateIndex,
      total: requiredTemplates.length + 1,
    })

    const bytes = await downloadTemplate(template, fetcher)
    compressedBytes += bytes.byteLength
    if (compressedBytes > ARCHIVE_LIMITS.maxTotalCompressedBytes) {
      return fail('Template ZIPs exceed the total compressed size limit.')
    }

    const wantedRules = preset.files.filter((rule) => rule.templateId === template.id)
    const inclusionRules = activeInclusions.filter(
      (rule) => rule.templateId === template.id,
    )
    const inclusionPaths = inclusionRules.flatMap((rule) => [
      ...(rule.mode === 'files' ? (rule.paths ?? []) : []),
      ...(rule.parameterEdits ?? []).map((edit) => edit.path),
    ])
    const archive = await readArchive(
      bytes,
      wantedRules,
      Array.from(icon.paths.get(template.id) ?? []),
      entryCount,
      uncompressedBytes,
      inclusionPaths,
      inclusionRules.some((rule) => rule.mode === 'all'),
    )
    entryCount += archive.entryCount
    uncompressedBytes += archive.uncompressedBytes

    for (const rule of wantedRules) {
      const source = archive.selectedFiles.get(rule.sourcePath)
      if (!source) return fail(`Template ZIP is missing required file: ${rule.sourcePath}`)
      const outputPath = validateArchivePath(rule.outputPath)
      const outputKey = outputPath.toLocaleLowerCase('en-US')
      if ([...outputFiles.keys()].some((path) => path.toLocaleLowerCase('en-US') === outputKey)) {
        return fail(`Build rules create a duplicate output path: ${outputPath}`)
      }
      const transformed = applyTextRules(source, rule, settings)
      uncompressedBytes += transformed.byteLength - source.byteLength
      if (uncompressedBytes > ARCHIVE_LIMITS.maxTotalUncompressedBytes) {
        return fail('Built files exceed the total uncompressed size limit.')
      }
      outputFiles.set(outputPath, transformed)
    }

    if (inclusionRules.length) {
      inclusionSources.set(template.id, archive.selectedFiles)
    }

    if (icon.paths.has(template.id)) iconAssets.set(template.id, archive.selectedFiles)
  }

  const iconBytes = await renderIcon(icon, iconAssets)
  if (preset.iconSource.layers) {
    uncompressedBytes += iconBytes.length
    if (uncompressedBytes > ARCHIVE_LIMITS.maxTotalUncompressedBytes) {
      return fail('Built files exceed the total uncompressed size limit.')
    }
  }
  for (const existingPath of outputFiles.keys()) {
    if (existingPath.toLocaleLowerCase('en-US') === preset.metadata.icon.toLocaleLowerCase('en-US')) {
      outputFiles.delete(existingPath)
    }
  }
  outputFiles.set(preset.metadata.icon, iconBytes)

  const includedPaths = new Map<string, string>()
  const originalsForComparison = new Map<string, Uint8Array>()
  for (const inclusion of activeInclusions) {
    const sources = inclusionSources.get(inclusion.templateId)!
    const paths = inclusion.mode === 'all' ? sources.keys() : inclusion.paths ?? []
    const editsByPath = new Map((inclusion.parameterEdits ?? []).map((edit) => [edit.path, edit.params]))
    for (const path of paths) {
      const pathKey = path.toLocaleLowerCase('en-US')
      if (
        pathKey === preset.metadata.icon.toLocaleLowerCase('en-US') ||
        icon.reserved.get(inclusion.templateId)?.has(pathKey)
      ) {
        continue
      }

      const includedPath = includedPaths.get(pathKey)
      if (includedPath === undefined && hasOutputPath(outputFiles, path)) continue

      const outputPath = includedPath ?? path
      const previous = outputFiles.get(outputPath)
      const source = previous ?? sources.get(path)!
      if (inclusion.includeUnchanged !== false) {
        originalsForComparison.delete(outputPath)
      } else if (includedPath === undefined) {
        originalsForComparison.set(outputPath, source)
      }
      const transformed = applyParameterEdits(
        source,
        outputPath,
        editsByPath.get(path) ?? [],
        preset,
        settings,
        globalParameters,
      )
      uncompressedBytes += transformed.byteLength - (previous?.byteLength ?? 0)
      if (uncompressedBytes > ARCHIVE_LIMITS.maxTotalUncompressedBytes) {
        return fail('Built files exceed the total uncompressed size limit.')
      }
      includedPaths.set(pathKey, outputPath)
      outputFiles.set(outputPath, transformed)
    }
  }

  for (const [path, original] of originalsForComparison) {
    const result = outputFiles.get(path)!
    if (result === original ||
      (result.byteLength === original.byteLength && result.every((byte, index) => byte === original[index]))) {
      outputFiles.delete(path)
      uncompressedBytes -= result.byteLength
    }
  }

  const generatedFiles = new Map<string, Uint8Array>([
    ['manifest.sii', strToU8(serializeManifest(preset.metadata))],
    ['mod_description.txt', strToU8(createModDescription(preset.metadata, settings, configCode, globalParameters))],
  ])
  for (const [path, bytes] of generatedFiles) {
    if (bytes.byteLength > ARCHIVE_LIMITS.maxFileBytes) {
      return fail(`Generated metadata file exceeds the per-file size limit: ${path}`)
    }
    uncompressedBytes += bytes.byteLength
    if (uncompressedBytes > ARCHIVE_LIMITS.maxTotalUncompressedBytes) {
      return fail('Built files exceed the total uncompressed size limit.')
    }
    for (const existingPath of outputFiles.keys()) {
      if (existingPath.toLocaleLowerCase('en-US') === path.toLocaleLowerCase('en-US')) {
        outputFiles.delete(existingPath)
      }
    }
    outputFiles.set(path, bytes)
  }
  if (outputFiles.size > ARCHIVE_LIMITS.maxFileCount) {
    return fail('Built archive contains too many files.')
  }

  if (outputFiles.size === 0) return fail('The preset did not select any files.')

  options.onProgress?.({
    message: 'Creating deterministic ZIP',
    completed: preset.templates.length,
    total: preset.templates.length + 1,
  })

  const zipEntries: Record<string, [Uint8Array, { os: number; attrs: number; mtime: Date }]> =
    Object.create(null) as Record<
      string,
      [Uint8Array, { os: number; attrs: number; mtime: Date }]
    >
  for (const path of [...outputFiles.keys()].sort()) {
    zipEntries[path] = [
      outputFiles.get(path)!,
      { os: 3, attrs: 0o100644 << 16, mtime: fixedTimestamp },
    ]
  }
  return zipSync(zipEntries, { level: 6, os: 3, mtime: fixedTimestamp })
}

export function outputFileName(preset: Preset, configCode: string): string {
  try {
    decodeSettingsCode(preset, configCode)
  } catch {
    return fail('Settings code cannot be used in a filename.')
  }
  return `${preset.archiveName}-${configCode}.scs`
}
