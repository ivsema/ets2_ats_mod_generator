import { strToU8, unzipSync, zipSync } from 'fflate'
import { describe, expect, it } from 'vitest'
import { buildArchive } from '../src/lib/archive'
import {
  evaluateArithmeticExpression,
  getExpressionIdentifiers,
} from '../src/lib/expression'
import { validatePreset, type ParameterEditValue, type Preset } from '../src/lib/preset'

function asArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const buffer = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(buffer).set(bytes)
  return buffer
}

async function sha256(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', asArrayBuffer(bytes))
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function makePreset(digest: string): Preset {
  return {
    id: 'computed-test',
    version: '1',
    name: 'Computed test',
    description: 'Computed parameter test fixture',
    archiveName: 'computed-test',
    templates: [{ id: 'base', url: '/base.zip', sha256: digest }],
    iconSource: { templateId: 'base', path: 'mod_icon.jpg' },
    fields: [
      {
        kind: 'select',
        id: 'monitor-aspect-ratio',
        label: 'Aspect ratio',
        defaultValue: '16:9',
        options: ['16:9', '21:9'],
        required: true,
      },
      {
        id: 'field-amount',
        label: 'Numeric input',
        defaultValue: '10',
        required: true,
        maxLength: 10,
      },
      {
        id: 'coords-l',
        label: 'Shadowing field',
        defaultValue: '10',
        required: true,
        maxLength: 10,
      },
    ],
    settingsCodeOrder: ['monitor-aspect-ratio', 'field-amount', 'coords-l'],
    computedParameters: [
      {
        name: 'expand_horizontal',
        expression: '(900 / monitor-aspect-ratio[1] * monitor-aspect-ratio[0]) - 1440',
      },
      { name: 'padding', expression: 'field-amount / 2' },
    ],
    files: [],
    inclusions: [],
    metadata: {
      packageVersion: '1.0',
      displayName: 'Computed test',
      icon: 'mod_icon.jpg',
      descriptionFile: 'mod_description.txt',
      author: 'Test',
      category: [],
      dlcDependencies: [],
      compatibleVersions: { exact: '1.60' },
      descriptionFragments: [],
    },
  }
}

async function buildFixture(contents: string) {
  const template = zipSync({
    'mod_icon.jpg': new Uint8Array([1, 2, 3]),
    'ui/test.sii': strToU8(contents),
  })
  return { template, preset: makePreset(await sha256(template)) }
}

describe('SII parameter switches', () => {
  it('selects literal and computed results, skipping unmatched and disabled edits', async () => {
    const { template, preset } = await buildFixture('ui::test : target {\n  x: 10\n}\n')
    preset.inclusions = [{
      templateId: 'base',
      mode: 'all',
      parameterEdits: [{
        path: 'ui/test.sii',
        params: [{
          block: 'target',
          params: [
            {
              key: 'x',
              switch: {
                fieldId: 'monitor-aspect-ratio',
                cases: [
                  { equals: '16:9', value: '0xFF112233' },
                  { equals: '21:9', expression: 'x + padding' },
                ],
                default: { expression: 'missing_local' },
              },
            },
            {
              key: 'y', action: 'add', after: 'x',
              switch: {
                parameterName: 'expand_horizontal',
                cases: [{ equals: 160, expression: 'x * 2' }],
                default: { value: 'wide' },
              },
            },
            {
              key: 'disabled', when: { fieldId: 'field-amount', equals: '20' },
              switch: { parameterName: 'padding', cases: [{ equals: 5, value: 'unused' }] },
            },
          ],
        }, {
          block: 'missing',
          params: [{
            key: 'ignored',
            switch: { parameterName: 'padding', cases: [{ equals: 0, value: 'unused' }] },
          }],
        }],
      }],
    }]
    for (const [ratio, x, y] of [['16:9', '0xFF112233', '20'], ['21:9', '15', 'wide']]) {
      const bytes = await buildArchive(preset, {
        'monitor-aspect-ratio': ratio, 'field-amount': '10', 'coords-l': '10',
      }, { fetcher: async () => new Response(asArrayBuffer(template)) })
      expect(new TextDecoder().decode(unzipSync(bytes)['ui/test.sii']))
        .toContain(`x: ${x}\n  y: ${y}\n`)
    }
  })

  it('validates selectors, all branches and defaults before building', () => {
    const preset = makePreset('a'.repeat(64))
    const branch = { equals: '16:9', value: '1' }
    const valid = { fieldId: 'monitor-aspect-ratio', cases: [branch] }
    const invalid = [
      { switch: { ...valid, cases: [] } },
      { switch: { ...valid, cases: [branch, branch] } },
      { switch: { ...valid, fieldId: 'unknown' } },
      { switch: { ...valid, parameterName: 'padding' } },
      { switch: { ...valid, cases: [{ equals: '4:3', value: '1' }] } },
      { switch: { parameterName: 'padding', cases: [{ equals: '5', value: '1' }] } },
      { switch: { ...valid, default: { value: 'bad\nline' } } },
      { switch: { ...valid, default: { expression: '1 +' } } },
      { switch: valid, value: '2' },
      { switch: valid, action: 'remove' },
    ]
    for (const rule of invalid) {
      const edit = { key: 'x', ...rule } as ParameterEditValue
      preset.inclusions = [{
        templateId: 'base', mode: 'all',
        parameterEdits: [{ path: 'ui/test.sii', params: [{ block: 'target', params: [edit] }] }],
      }]
      expect(() => validatePreset(preset), JSON.stringify(rule)).toThrow()
    }
  })
})

describe('safe arithmetic expressions', () => {
  it('respects operator precedence, unary signs, and parentheses', () => {
    expect(evaluateArithmeticExpression('-2 + 3 * (4 + 1) / 5', () => 0)).toBe(1)
  })

  it('reports malformed expressions, division by zero, and non-finite results', () => {
    expect(() => evaluateArithmeticExpression('2 + * 3', () => 1))
      .toThrow('expected a number, variable, or parenthesized expression')
    expect(() => evaluateArithmeticExpression('1 / 0', () => 1)).toThrow('divides by zero')
    expect(() => evaluateArithmeticExpression('1e308 * 1e308', () => 1)).toThrow('non-finite')
  })

  it('tokenizes user field components and validates earlier-only global dependencies', () => {
    expect(getExpressionIdentifiers('monitor-aspect-ratio[0] + field-amount'))
      .toEqual(['monitor-aspect-ratio[0]', 'field-amount'])

    const preset = makePreset('a'.repeat(64))
    expect(() => validatePreset(preset)).not.toThrow()

    preset.computedParameters = [
      { name: 'first', expression: 'later + 1' },
      { name: 'later', expression: '2' },
    ]
    expect(() => validatePreset(preset)).toThrow('earlier globals only')

    preset.computedParameters = [{ name: 'first', expression: 'unknown_value + 1' }]
    expect(() => validatePreset(preset)).toThrow('Unknown variable unknown_value')

    preset.computedParameters = [{ name: 'first', expression: '1 / 0' }]
    expect(() => validatePreset(preset)).toThrow('divides by zero')

    preset.computedParameters = [{ name: 'first', expression: '2 + * 3' }]
    expect(() => validatePreset(preset)).toThrow('expected a number, variable, or parenthesized expression')
  })

  it('resolves global, field, and block-local values in that precedence order', async () => {
    const { template, preset } = await buildFixture(
      'ui::test : target.block {\n' +
      'coords_l: 2\n' +
      '  padding: 999\n' +
      '  local_only: 3\n' +
      'result: 0\n' +
      '}\n',
    )
    preset.inclusions = [{
      templateId: 'base',
      mode: 'files',
      paths: ['ui/test.sii'],
      parameterEdits: [{
        path: 'ui/test.sii',
        params: [{
          block: 'target.block',
          params: [{
            key: 'result',
            expression: 'coords-l + padding + local_only + expand_horizontal / 16',
          }],
        }],
      }],
    }]
    const bytes = await buildArchive(
      preset,
      {
        'monitor-aspect-ratio': '16:9',
        'field-amount': '10',
        'coords-l': '10',
      },
      { fetcher: async () => new Response(asArrayBuffer(template), { status: 200 }) },
    )
    const output = unzipSync(bytes)

    expect(new TextDecoder().decode(output['ui/test.sii'])).toContain('result: 28')
  })

  it('uses typed computed values in inclusion, metadata, and computed parameter conditions', async () => {
    const { template, preset } = await buildFixture('test content')
    preset.computedParameters = [
      { name: 'enabled', value: true },
      { name: 'disabled', value: false, when: { parameterName: 'enabled', equals: true } },
      { name: 'amount', expression: '5 * 2', when: { parameterName: 'disabled', equals: false } },
      { name: 'inactive', value: false, when: { parameterName: 'enabled', equals: false } },
    ]
    preset.inclusions = [{
      templateId: 'base',
      mode: 'files',
      paths: ['ui/test.sii'],
      when: { parameterName: 'amount', equals: 10 },
    }]
    preset.metadata.descriptionFragments = [
      { text: 'enabled', when: { parameterName: 'enabled', equals: true } },
      { text: 'disabled', when: { parameterName: 'disabled', equals: false } },
      { text: 'inactive', when: { parameterName: 'inactive', equals: false } },
    ]

    const output = unzipSync(await buildArchive(preset, {}, {
      fetcher: async () => new Response(asArrayBuffer(template)),
    }))
    expect(output['ui/test.sii']).toBeDefined()
    expect(new TextDecoder().decode(output['mod_description.txt'])).toBe('enabled\ndisabled')

    preset.inclusions[0].when = { parameterName: 'amount', equals: true }
    expect(() => validatePreset(preset)).toThrow('matching value')

    preset.computedParameters[0].when = { parameterName: 'disabled', equals: false }
    expect(() => validatePreset(preset)).toThrow('earlier computed parameter')
  })

  it('uses original block values for all edits and preserves CRLF and inline comments', async () => {
    const original =
      'ui::test : target.block {\r\n' +
      '  coords_l: 0   # left\r\n' +
      '  coords_r: 1440 # right\r\n' +
      '  area_l: 9 # area left\r\n' +
      '  area_r: 1431 # area right\r\n' +
      '}\r\n'
    const { template, preset } = await buildFixture(original)
    preset.inclusions = [{
      templateId: 'base',
      mode: 'files',
      paths: ['ui/test.sii'],
      parameterEdits: [{
        path: 'ui/test.sii',
        params: [{
          block: 'target.block',
          params: [
            { key: 'coords_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'coords_r', expression: 'coords_r + (expand_horizontal / 2)' },
            { key: 'area_l', expression: 'coords_l - (expand_horizontal / 2)' },
            { key: 'area_r', expression: 'coords_r + (expand_horizontal / 2)' },
          ],
        }],
      }],
    }]
    const bytes = await buildArchive(
      preset,
      { 'monitor-aspect-ratio': '16:9', 'field-amount': '10', 'coords-l': '10' },
      { fetcher: async () => new Response(asArrayBuffer(template), { status: 200 }) },
    )
    const output = new TextDecoder().decode(unzipSync(bytes)['ui/test.sii'])

    expect(output).toBe(
      'ui::test : target.block {\r\n' +
      '  coords_l: -80   # left\r\n' +
      '  coords_r: 1520 # right\r\n' +
      '  area_l: -80 # area left\r\n' +
      '  area_r: 1520 # area right\r\n' +
      '}\r\n',
    )
  })

  it('reports unknown local identifiers and dynamic division by zero', async () => {
    const { template, preset } = await buildFixture(
      'ui::test : target.block {\n  value: 1\n}\n',
    )
    preset.inclusions = [{
      templateId: 'base',
      mode: 'files',
      paths: ['ui/test.sii'],
      parameterEdits: [{
        path: 'ui/test.sii',
        params: [{
          block: 'target.block',
          params: [{ key: 'value', expression: 'missing_local + 1' }],
        }],
      }],
    }]
    const fetcher = async () => new Response(asArrayBuffer(template), { status: 200 })

    await expect(buildArchive(
      preset,
      { 'monitor-aspect-ratio': '16:9', 'field-amount': '10', 'coords-l': '10' },
      { fetcher },
    )).rejects.toThrow('Unknown local parameter missing_local')

    preset.computedParameters = [{ name: 'scale', expression: '1 / field-amount' }]
    preset.inclusions[0].parameterEdits[0].params[0].params[0].expression = 'scale'
    await expect(buildArchive(
      preset,
      { 'monitor-aspect-ratio': '16:9', 'field-amount': '0', 'coords-l': '10' },
      { fetcher },
    )).rejects.toThrow('divides by zero')
  })
})
