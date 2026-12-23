import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { makeOptional } from '../src/lib/optional-mod'
import preset from '../src/presets/optional-mod.preset'

const payload = new Uint8Array([0, 1, 255, 7])
function mod(fields: string, name = 'mod.scs', path = 'manifest.sii') {
  const source = '\uFEFFSiiNunit\r\n{\r\nmod_package : .demo {\r\n' +
    '  display_name: "Тест # } //"\r\n' + fields + '\r\n}\r\n}\r\n'
  const zip = zipSync({ [path]: strToU8(source), 'data/file.bin': payload })
  return new File([zip], name)
}

async function convert(file: File) {
  const blob = await makeOptional(file, preset.supportedCategories)
  if (!blob) throw new Error('Expected a converted archive')
  return unzipSync(new Uint8Array(await blob.arrayBuffer()))
}

describe('optional mod preset', () => {
  it.each(['weather_setup', 'physics', 'ui', 'graphics', 'sound'])('accepts %s', async (category) => {
    const fields = '  category[]: "' + category + '" # valid'
    const files = await convert(mod(fields))
    expect(files['data/file.bin']).toEqual(payload)
    const result = strFromU8(files['manifest.sii'])
    expect(result).toContain('  mp_mod_optional: true\r\n' + fields + '\r\n}')
    expect(result).toContain('Тест # } //')
    expect(files['manifest.sii'].slice(0, 3)).toEqual(new Uint8Array([239, 187, 191]))
  })

  it('skips archive creation for an already optional mod', async () => {
    const file = mod('mp_mod_optional: true // keep\ncategory[]: "ui"')
    await expect(makeOptional(file, preset.supportedCategories)).resolves.toBeNull()
  })

  it('updates false without duplicating the flag', async () => {
    const files = await convert(mod('category[]: "ui"\ncategory[]: sound\nmp_mod_optional: false // keep', 'mod.ZIP'))
    const text = strFromU8(files['manifest.sii'])
    expect(text.match(/mp_mod_optional/g)).toHaveLength(1)
    expect(text).toContain('mp_mod_optional: true // keep')
  })

  it('keeps the flag outside multiline comments', async () => {
    const files = await convert(mod('category[]: "ui" /*\ncategory[]: "truck"\n*/'))
    expect(strFromU8(files['manifest.sii'])).toContain('mp_mod_optional: true\r\ncategory[]: "ui" /*')
  })

  it.each([
    mod('category[]: "ui"\nauthor: "name" category[]: "truck"'),
    mod(''),
    mod('# category[]: "ui"\n/*\ncategory[]: sound\n*/'),
    mod('category[]: "truck"'),
    mod('mp_mod_optional: true\ncategory[]: "truck"'),
    mod('category[]: "ui"\ncategory[]: "truck"'),
    mod('category[]: "ui" category[]: "sound"'),
    mod('category[]: "ui"', 'mod.scs', 'folder/manifest.sii'),
    mod('category[]: "ui"', 'mod.txt'),
    new File(['invalid'], 'mod.scs'),
  ])('rejects unsupported input %#', async (file) => {
    await expect(convert(file)).rejects.toThrow(/^данный мод не поддерживается$/)
  })
})
