import { BlobReader, BlobWriter, TextReader, Uint8ArrayWriter, ZipReader, ZipWriter } from '@zip.js/zip.js'
import { ARCHIVE_LIMITS, validateArchivePath } from './preset'

export const unsupportedMod = 'данный мод не поддерживается'
const manifestPath = 'manifest.sii'

function rejectMod(): never {
  throw new Error(unsupportedMod)
}

function editManifest(source: string, supported: string[]): string | null {
  // Keep offsets intact so edits leave comments, quoted strings and line endings alone.
  const clean = source.replace(/"(?:\\.|[^"\\\r\n])*"|#[^\r\n]*|\/\/[^\r\n]*|\/\*[\s\S]*?\*\//g,
    (token) => token.startsWith('"') ? token : token.replace(/[^\r\n]/g, ' '))
  const structure = clean.replace(/"(?:\\.|[^"\\\r\n])*"/g, (token) => ' '.repeat(token.length))
  const header = /^\s*SiiNunit\s*\{\s*mod_package\s*:\s*[\w.-]+\s*\{/.exec(structure)
  if (!header || !/^[^{}]*\}\s*\}\s*$/.test(structure.slice(header[0].length))) rejectMod()

  const start = header[0].length
  const body = clean.slice(start, structure.indexOf('}', start))
  let categoryStart = -1
  let indent = ''
  let flag: { start: number; end: number } | undefined
  for (const match of body.matchAll(/[^\r\n]+/g)) {
    const line = match[0]
    const offset = start + match.index
    const code = structure.slice(offset, offset + line.length)
    if (/\S\s+\b(?:category\s*\[|mp_mod_optional\s*:)/.test(code)) rejectMod()
    if (/^\s*category\b/.test(line)) {
      const category = /^(\s*)category\s*\[\s*\]\s*:\s*(?:"(\w+)"|(\w+))\s*$/.exec(line)
      if (!category || !supported.includes(category[2] ?? category[3])) rejectMod()
      categoryStart = offset + category[1].length
      indent = /^\s*/.exec(source.slice(offset, categoryStart))?.[0] ?? ''
    } else if (/^\s*mp_mod_optional\b/.test(line)) {
      const value = /^(\s*mp_mod_optional\s*:\s*)(\S+)\s*$/.exec(line)
      if (!value || flag) rejectMod()
      const position = offset + value[1].length
      flag = { start: position, end: position + value[2].length }
    }
  }
  if (categoryStart < 0) rejectMod()
  if (flag && source.slice(flag.start, flag.end) === 'true') return null
  if (flag) return source.slice(0, flag.start) + 'true' + source.slice(flag.end)
  const newline = source.match(/\r\n?|\n/)?.[0] ?? '\n'
  return source.slice(0, categoryStart) + 'mp_mod_optional: true' + newline + indent + source.slice(categoryStart)
}

/** Returns null when the supported mod is already optional. */
export async function makeOptional(file: File, supported: string[]): Promise<Blob | null> {
  try {
    if (!/\.(zip|scs)$/i.test(file.name)) rejectMod()
    const reader = new ZipReader(new BlobReader(file), { useWebWorkers: false })
    let updated: string | null
    try {
      const entries = await reader.getEntries()
      const names = new Set<string>()
      for (const entry of entries) {
        const path = validateArchivePath(entry.filename.replace(/\/$/, '')).toLowerCase()
        if (names.has(path) || entry.encrypted) rejectMod()
        names.add(path)
      }
      const manifest = entries.find((entry) => entry.filename === manifestPath)
      if (!manifest || manifest.directory || manifest.uncompressedSize > ARCHIVE_LIMITS.maxFileBytes) rejectMod()
      const bytes = await manifest.getData(new Uint8ArrayWriter(), { checkSignature: true })
      const source = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
      updated = editManifest(source, supported)
      if (updated === null) return null
    } finally {
      await reader.close()
    }

    // Copy the remaining entries in compressed form, including large textures and sound banks.
    const writer = new ZipWriter(new BlobWriter('application/zip'), { useWebWorkers: false })
    await writer.appendZip(new BlobReader(file), { filter: (entry) => entry.filename !== manifestPath })
    await writer.add(manifestPath, new TextReader(updated), { level: 0, dataDescriptor: false })
    return await writer.close()
  } catch {
    return rejectMod()
  }
}
