import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { expect, it } from 'vitest'
import { resolveTemplateUrl } from '../src/lib/archive'
import { PRESETS } from '../src/lib/load-presets'
import { createShareUrlFromCode } from '../src/lib/settings-code'

it.each(['/', '/repo/', './'])('loads local templates with Vite base %s', (base) => {
  const path = base === '/' ? '/' : '/repo/'
  const page = createShareUrlFromCode('example', 'abc', 'https://example.org' + path, 1)
  expect(new URL(page).pathname).toBe(path)
  for (const preset of PRESETS) {
    if (!('templates' in preset)) continue
    for (const { url, sha256 } of preset.templates) {
      if (!url.startsWith('/templates/')) continue
      expect(new URL(resolveTemplateUrl(url, base), page).pathname).toBe(path + url.slice(1))
      expect(createHash('sha256').update(readFileSync('public' + url)).digest('hex')).toBe(sha256)
    }
  }
})

it.each(['https://example.org/templates/test.zip', '//cdn.example.org/test.zip', './local.zip', '/other/file.zip'])(
  'preserves unrelated URL %s',
  (url) => expect(resolveTemplateUrl(url, '/repo/')).toBe(url),
)
