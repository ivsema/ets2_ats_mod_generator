import { evaluateArithmeticExpression } from './expression'
import { isValidComputedCondition, validateComputedParameters } from './computed-parameters'
import { parseResolution } from './resolution'

interface PresetFieldBase {
  id: string
  label: string
  when?: SettingCondition
  lockLevel?: number
}

export interface TextPresetField extends PresetFieldBase {
  kind?: 'text'
  defaultValue: string
  required: boolean
  maxLength: number
}

export interface CheckboxPresetField extends PresetFieldBase {
  kind: 'checkbox'
  defaultValue: boolean
  exclusiveGroup?: string
}

export interface SelectPresetField extends PresetFieldBase {
  kind: 'select'
  defaultValue: string
  options: string[]
  required: boolean
}

export interface ResolutionPresetField extends PresetFieldBase {
  kind: 'resolution'
  defaultValue?: string
}

export type PresetField = TextPresetField | CheckboxPresetField | SelectPresetField | ResolutionPresetField

export interface TemplateSource {
  id: string
  url: string
  sha256: string
}

interface IconLayerBase {
  when?: PresetCondition
  x?: number
  y?: number
  opacity?: number
}

export interface IconImage extends IconLayerBase {
  kind: 'image'
  templateId?: string
  path: string
  width?: number
  height?: number
  fit?: 'contain' | 'cover' | 'stretch'
}

export interface IconText extends IconLayerBase {
  kind: 'text'
  text?: string
  appendField?: string
  fontFamily?: string
  fontSize?: number
  fontWeight?: 'normal' | 'bold'
  color?: string
  align?: 'left' | 'center' | 'right'
  baseline?: 'top' | 'middle' | 'bottom'
  strokeColor?: string
  strokeWidth?: number
  maxWidth?: number
}

export interface IconSource {
  layers?: (IconImage | IconText)[]
  quality?: number
  templateId: string
  path: string
}

export interface TextReplacement {
  token: string
  fieldId: string
}

export interface FileRule {
  templateId: string
  sourcePath: string
  outputPath: string
  replacements?: TextReplacement[]
}

export interface SettingCondition {
  fieldId: string
  equals: string | boolean
  parameterName?: never
}

export interface ComputedCondition {
  parameterName: string
  equals: number | boolean
  fieldId?: never
}

export type PresetCondition = SettingCondition | ComputedCondition
export type ComputedValue = number | boolean

type ParameterResult =
  | { expression: string; value?: never; switch?: never }
  | { value: string; expression?: never; switch?: never }

type ParameterSwitch = {
  default?: ParameterResult
} & (
  | { fieldId: string; parameterName?: never; cases: ({ equals: string | boolean } & ParameterResult)[] }
  | { parameterName: string; fieldId?: never; cases: ({ equals: ComputedValue } & ParameterResult)[] }
)

type ParameterValue = ParameterResult | { switch: ParameterSwitch; value?: never; expression?: never }

export type ParameterEditValue = { key: string; when?: PresetCondition } & (
  | ({ action?: 'set'; after?: never } & ParameterValue)
  | ({ action: 'add'; after: string } & ParameterValue)
  | { action: 'remove'; after?: never; expression?: never; value?: never; switch?: never }
)

export type ParameterEditBlock =
  | { block: string | string[]; action?: 'edit'; params: ParameterEditValue[] }
  | { block: string | string[]; action: 'remove'; params?: never }
  | { block: string; action: 'add'; type: string; after: string; params: ParameterEditValue[] }
  | { block: string; action: 'replace'; type: string; params: ParameterEditValue[] }

export interface ParameterEditFile {
  path: string
  params: ParameterEditBlock[]
}

export type ComputedParameter = {
  name: string
  when?: PresetCondition
} & (
  | { expression: string; value?: never }
  | { value: ComputedValue; expression?: never }
)

export interface ArchiveInclusionRule {
  templateId: string
  mode: 'files' | 'all'
  includeUnchanged?: boolean
  paths?: string[]
  when?: PresetCondition
  parameterEdits?: ParameterEditFile[]
}

export interface CompatibleVersionRange {
  from: string
  to: string
}

export interface ExactCompatibleVersion {
  exact: string
}

export type CompatibleVersions = CompatibleVersionRange | ExactCompatibleVersion

export interface ConditionalDescriptionFragment {
  when?: PresetCondition
  text: string
  appendField?: string
}

export interface ModMetadata {
  packageVersion: string
  displayName: string
  icon: string
  descriptionFile: string
  author: string
  category: string[]
  dlcDependencies: string[]
  mpModOptional?: true
  compatibleVersions?: CompatibleVersions
  descriptionFragments: ConditionalDescriptionFragment[]
}

export interface Preset {
  id: string
  version: string
  name: string
  description: string
  templates: TemplateSource[]
  iconSource: IconSource
  fields: PresetField[]
  settingsCodeOrder: string[]
  computedParameters?: ComputedParameter[]
  files: FileRule[]
  inclusions?: ArchiveInclusionRule[]
  archiveName: string
  metadata: ModMetadata
}

export type PresetSettings = Record<string, string | boolean>

export const ARCHIVE_LIMITS = {
  maxCompressedBytes: 64 * 1024 * 1024,
  maxTotalCompressedBytes: 128 * 1024 * 1024,
  maxFileCount: 2_000,
  maxFileBytes: 32 * 1024 * 1024,
  maxTotalUncompressedBytes: 128 * 1024 * 1024,
  maxTemplateCount: 8,
} as const

const identifierPattern = /^[a-z0-9][a-z0-9-]{0,63}$/
const sha256Pattern = /^[a-f0-9]{64}$/
const twoPartVersionPattern = /^(\d+)\.(\d+)$/

function isSingleLineString(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    !Array.from(value).some((character) => {
      const codePoint = character.codePointAt(0) ?? 0
      return codePoint < 32 || codePoint === 127
    })
  )
}

function parseTwoPartVersion(value: unknown): [number, number] | null {
  if (typeof value !== 'string') return null
  const match = twoPartVersionPattern.exec(value)
  if (!match) return null
  const major = Number(match[1])
  const minor = Number(match[2])
  if (!Number.isSafeInteger(major) || !Number.isSafeInteger(minor)) return null
  return [major, minor]
}

export function validateArchivePath(path: string): string {
  if (
    path.length === 0 ||
    path.length > 240 ||
    path.startsWith('/') ||
    path.includes('\\') ||
    Array.from(path).some((character) => {
      const codePoint = character.codePointAt(0) ?? 0
      return codePoint < 32 || codePoint === 127
    })
  ) {
    throw new Error(`Unsafe archive path: ${path || '(empty)'}`)
  }

  const segments = path.split('/')
  const reservedDeviceName = /^(con|prn|aux|nul|conin\$|conout\$|com[1-9]|lpt[1-9])(?:\.|$)/i
  if (
    segments.some(
      (segment) =>
        segment === '' ||
        segment === '.' ||
        segment === '..' ||
        /[<>:"|?*]/.test(segment) ||
        segment.endsWith('.') ||
        segment.endsWith(' ') ||
        reservedDeviceName.test(segment),
    )
  ) {
    throw new Error(`Unsafe archive path: ${path}`)
  }

  return path
}

function validBlockId(id: string): boolean {
  return typeof id === 'string' && /^[A-Za-z0-9_.-]+$/.test(id)
}

function validParameterKey(key: string): boolean {
  return typeof key === 'string' && /^[A-Za-z_]\w*(?:\[(?:0|[1-9]\d*)\])?$/.test(key)
}

function validateParameterResult(result: ParameterResult, context: string): void {
  if (!result || result.switch !== undefined) {
    throw new Error(`Invalid parameter result for ${context}.`)
  }
  if (typeof result.expression === 'string' && result.value === undefined) {
    evaluateArithmeticExpression(result.expression, () => 1)
  } else if (
    typeof result.value !== 'string' || result.expression !== undefined ||
    Array.from(result.value).some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127)
  ) {
    throw new Error(`Parameter ${context} requires one single-line value or expression.`)
  }
}

function validateParameterSwitch(preset: Preset, choice: ParameterSwitch, context: string): void {
  if (!choice || !Array.isArray(choice.cases) || !choice.cases.length ||
    (choice.fieldId !== undefined) === (choice.parameterName !== undefined)) {
    throw new Error(`Switch for ${context} requires one selector and a non-empty list of cases.`)
  }
  const seen = new Set<string | number | boolean>()
  for (const branch of choice.cases) {
    const equals = branch?.equals
    const valid = choice.parameterName !== undefined
      ? typeof equals !== 'string' && isValidComputedCondition(
        { parameterName: choice.parameterName, equals }, preset.computedParameters ?? [],
      )
      : typeof equals !== 'number' && isValidSettingCondition(preset, { fieldId: choice.fieldId, equals })
    if (!valid) throw new Error(`Invalid switch selector or case value for ${context}.`)
    if (seen.has(equals)) throw new Error(`Duplicate switch case ${equals} for ${context}.`)
    seen.add(equals)
    validateParameterResult(branch, context)
  }
  if (choice.default !== undefined) validateParameterResult(choice.default, context)
}

function validateParameterEdits(
  preset: Preset,
  edits: ParameterEditValue[],
  completeBlock: boolean,
  context: string,
): void {
  const keys = new Set<string>()
  for (const edit of edits) {
    if (!validParameterKey(edit.key)) throw new Error(`Invalid parameter key ${edit.key} in ${context}.`)
    if (keys.has(edit.key)) throw new Error(`Parameter edits for ${context} must have unique keys.`)
    keys.add(edit.key)

    if (edit.when && !isValidPresetCondition(preset, edit.when)) {
      throw new Error(`Condition for ${edit.key} in ${context} must reference a valid form field or computed parameter and a matching value.`)
    }

    const action = edit.action ?? 'set'
    if (!['set', 'add', 'remove'].includes(action) || (completeBlock && action !== 'set')) {
      throw new Error(`Invalid operation for ${edit.key} in ${context}.`)
    }
    if (edit.action === 'remove') {
      const key = edit.key
      if (edit.value !== undefined || edit.expression !== undefined || edit.switch !== undefined) {
        throw new Error(`Removed parameter ${key} in ${context} cannot have a value.`)
      }
      continue
    }
    if (edit.action === 'add' && (!validParameterKey(edit.after) || edit.after === edit.key)) {
      throw new Error(`Invalid insertion anchor for ${edit.key} in ${context}.`)
    }
    const target = `${edit.key} in ${context}`
    if (edit.switch === undefined) {
      validateParameterResult(edit, target)
    } else {
      if (edit.value !== undefined || edit.expression !== undefined) {
        throw new Error(`Switch for ${target} cannot be combined with value or expression.`)
      }
      validateParameterSwitch(preset, edit.switch, target)
    }
  }
}

function validateIconLayers(preset: Preset, templateIds: Set<string>) {
  const { layers, quality, path } = preset.iconSource
  if (layers === undefined && quality === undefined) return
  const imagePath = /\.(png|jpe?g)$/i
  const color = /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i
  const unit = (value?: number) => value === undefined || (Number.isFinite(value) && value >= 0 && value <= 1)
  const size = (value?: number) => value === undefined || (Number.isFinite(value) && value > 0)
  const field = (id: string) => preset.fields.some(item => item.id === id)
  if (!Array.isArray(layers) || !unit(quality) || !imagePath.test(path) ||
      !/^[^/]+\.jpg$/i.test(preset.metadata.icon)) {
    throw new Error('Dynamic icon requires layers, a PNG/JPEG source, quality 0–1 and a root .jpg output.')
  }
  for (const [index, layer] of layers.entries()) {
    const error = new Error(`Invalid icon layer ${index + 1}.`)
    if (!layer || !unit(layer.opacity) || [layer.x, layer.y].some(n => n !== undefined && !Number.isFinite(n)) ||
        (layer.when !== undefined && (!layer.when || !isValidPresetCondition(preset, layer.when)))) throw error

    if (layer.kind === 'image') {
      if (!templateIds.has(layer.templateId ?? preset.iconSource.templateId) ||
          !imagePath.test(layer.path) || !size(layer.width) || !size(layer.height) ||
          (layer.fit !== undefined && !['contain', 'cover', 'stretch'].includes(layer.fit))) throw error
      validateArchivePath(layer.path)
      continue
    }
    if (layer.kind !== 'text' || (layer.text === undefined && layer.appendField === undefined) ||
        (layer.text !== undefined && !isSingleLineString(layer.text)) ||
        (layer.appendField !== undefined && !field(layer.appendField)) ||
        !size(layer.fontSize) || !size(layer.maxWidth) ||
        (layer.strokeWidth !== undefined && layer.strokeWidth !== 0 && !size(layer.strokeWidth)) ||
        [layer.color, layer.strokeColor].some(c => c !== undefined && !color.test(c)) ||
        (layer.fontFamily !== undefined && (!isSingleLineString(layer.fontFamily) || !layer.fontFamily.trim())) ||
        (layer.fontWeight !== undefined && !['normal', 'bold'].includes(layer.fontWeight)) ||
        (layer.align !== undefined && !['left', 'center', 'right'].includes(layer.align)) ||
        (layer.baseline !== undefined && !['top', 'middle', 'bottom'].includes(layer.baseline))) throw error

    for (const [, token] of (layer.text ?? '').matchAll(/\{([^{}]*)\}/g)) {
      if (['author', 'display_name', 'package_version', 'config_code'].includes(token)) continue
      if (token.startsWith('field:') && field(token.slice(6))) continue
      if (token.startsWith('aspect:') && preset.fields.some(f => f.kind === 'resolution' && f.id === token.slice(7))) continue
      if (token.startsWith('parameter:') && preset.computedParameters?.some(p => p.name === token.slice(10))) continue
      throw new Error(`Unknown icon placeholder: {${token}}`)
    }
  }
}

export function validatePreset(preset: Preset): void {
  if (!identifierPattern.test(preset.id) || preset.version.trim() === '') {
    throw new Error('Preset identity or version is invalid.')
  }
  if (
    preset.name.trim() === '' ||
    !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(preset.archiveName)
  ) {
    throw new Error('Preset name and archive name are required.')
  }
  if (preset.templates.length === 0) {
    throw new Error('A preset must define at least one template.')
  }
  if (preset.templates.length > ARCHIVE_LIMITS.maxTemplateCount) {
    throw new Error(`A preset cannot use more than ${ARCHIVE_LIMITS.maxTemplateCount} templates.`)
  }

  const templateIds = new Set<string>()
  for (const template of preset.templates) {
    if (!identifierPattern.test(template.id) || templateIds.has(template.id)) {
      throw new Error(`Invalid or duplicate template id: ${template.id}`)
    }
    if (!sha256Pattern.test(template.sha256)) {
      throw new Error(`Template ${template.id} must have a lowercase SHA-256 digest.`)
    }
    if (template.url.trim() === '') {
      throw new Error(`Template ${template.id} has an invalid URL.`)
    }
    try {
      const url = new URL(template.url, globalThis.location?.origin ?? 'https://localhost')
      if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        throw new Error()
      }
    } catch {
      throw new Error(`Template ${template.id} has an invalid URL.`)
    }
    templateIds.add(template.id)
  }
  if (
    !preset.iconSource ||
    !templateIds.has(preset.iconSource.templateId) ||
    typeof preset.iconSource.path !== 'string'
  ) {
    throw new Error('Preset icon source must reference a template and archive path.')
  }
  validateArchivePath(preset.iconSource.path)

  if (preset.fields.length > 50) {
    throw new Error('A preset cannot define more than 50 user fields.')
  }

  const fieldIds = new Set<string>()
  for (const field of preset.fields) {
    let invalid = !identifierPattern.test(field.id) || fieldIds.has(field.id) || field.label.trim() === ''
    if (field.lockLevel !== undefined) {
      invalid ||= !Number.isSafeInteger(field.lockLevel) || field.lockLevel < 1
    }
    if (field.kind === 'checkbox') {
      invalid ||= typeof field.defaultValue !== 'boolean'
      if (field.exclusiveGroup) {
        invalid ||= !identifierPattern.test(field.exclusiveGroup)
      }
    } else if (field.kind === 'select') {
      invalid ||=
        typeof field.defaultValue !== 'string' ||
        !field.options.length ||
        !field.options.every(isSingleLineString) ||
        !field.options.includes(field.defaultValue) ||
        !field.required
    } else if (field.kind === 'resolution') {
      invalid ||= field.defaultValue !== undefined && field.defaultValue !== '' &&
        !parseResolution(field.defaultValue)
    } else {
      invalid ||=
        typeof field.defaultValue !== 'string' ||
        !Number.isInteger(field.maxLength) ||
        field.maxLength < 1 ||
        field.maxLength > 500 ||
        field.defaultValue.length > field.maxLength ||
        (field.required && field.defaultValue.trim() === '')
    }
    if (invalid) {
      throw new Error(`Preset field ${field.id} is invalid.`)
    }
    fieldIds.add(field.id)
  }
  for (const field of preset.fields) {
    if (field.when && !isValidSettingCondition(preset, field.when)) {
      throw new Error(`Condition for setting ${field.id} must reference a valid form field and value.`)
    }
  }
  const activeDefaults = activeSettingFieldIds(preset, {})
  validateExclusiveCheckboxes(preset, initialPresetSettings(preset), activeDefaults)
  if (
    !Array.isArray(preset.settingsCodeOrder) ||
    preset.settingsCodeOrder.length !== preset.fields.length ||
    new Set(preset.settingsCodeOrder).size !== preset.settingsCodeOrder.length ||
    preset.settingsCodeOrder.some((fieldId) => !fieldIds.has(fieldId))
  ) {
    throw new Error('Settings code order must list every configurable field exactly once.')
  }
  validateComputedParameters(preset)
  for (const parameter of preset.computedParameters ?? []) {
    if (parameter.when && parameter.when.parameterName === undefined &&
      !isValidSettingCondition(preset, parameter.when)) {
      throw new Error(`Condition for computed parameter ${parameter.name} must reference a valid form field and value.`)
    }
  }

  const metadata = preset.metadata
  if (
    !metadata ||
    !isSingleLineString(metadata.packageVersion) ||
    !isSingleLineString(metadata.displayName) ||
    !isSingleLineString(metadata.author) ||
    !isSingleLineString(metadata.icon) ||
    !isSingleLineString(metadata.descriptionFile) ||
    !Array.isArray(metadata.category) ||
    !Array.isArray(metadata.dlcDependencies) ||
    (metadata.mpModOptional !== undefined && metadata.mpModOptional !== true) ||
    !Array.isArray(metadata.descriptionFragments)
  ) {
    throw new Error('Preset manifest metadata is invalid.')
  }
  validateArchivePath(metadata.icon)
  validateIconLayers(preset, templateIds)
  validateArchivePath(metadata.descriptionFile)
  for (const [label, values] of [
    ['category', metadata.category],
    ['dlc_dependencies', metadata.dlcDependencies],
  ] as const) {
    if (!values.every(isSingleLineString)) {
      throw new Error(`Preset ${label} values must be single-line strings.`)
    }
  }

  const versions = metadata.compatibleVersions
  if (versions !== undefined) {
    if (!versions || typeof versions !== 'object') {
      throw new Error('Compatible versions must specify an exact version or a range.')
    }
    if ('exact' in versions) {
      if (!parseTwoPartVersion(versions.exact)) {
        throw new Error('Exact compatible version must be a valid two-part version.')
      }
    } else {
      const fromVersion = parseTwoPartVersion(versions.from)
      const toVersion = parseTwoPartVersion(versions.to)
      if (!fromVersion || !toVersion || fromVersion[0] !== toVersion[0]) {
        throw new Error('Compatible version range must use valid two-part versions in the same major.')
      }
      if (toVersion[1] < fromVersion[1]) {
        throw new Error('Compatible version range end must not precede its start.')
      }
      if (toVersion[1] - fromVersion[1] > 10_000) {
        throw new Error('Compatible version range cannot contain more than 10,001 versions.')
      }
    }
  }

  for (const fragment of metadata.descriptionFragments) {
    const appendedField = fragment?.appendField
      ? preset.fields.find((field) => field.id === fragment.appendField)
      : undefined
    if (
      !fragment ||
      (fragment.when && (fragment.when.parameterName !== undefined
        ? !isValidComputedCondition(fragment.when, preset.computedParameters ?? [])
        : !fieldIds.has(fragment.when.fieldId) ||
          (typeof fragment.when.equals !== 'string' && typeof fragment.when.equals !== 'boolean'))) ||
      typeof fragment.text !== 'string' ||
      (fragment.appendField !== undefined &&
        (!appendedField || appendedField.kind === 'checkbox'))
    ) {
      throw new Error('Preset description fragment must reference a valid form field and value.')
    }
  }

  const outputPaths = new Set<string>()
  for (const file of preset.files) {
    validateArchivePath(file.sourcePath)
    validateArchivePath(file.outputPath)
    if (!templateIds.has(file.templateId)) {
      throw new Error(`File rule references unknown template ${file.templateId}.`)
    }
    const outputKey = file.outputPath.toLocaleLowerCase('en-US')
    if (outputPaths.has(outputKey)) {
      throw new Error(`Duplicate output path: ${file.outputPath}`)
    }
    outputPaths.add(outputKey)

    for (const replacement of file.replacements ?? []) {
      const field = preset.fields.find((item) => item.id === replacement.fieldId)
      if (replacement.token.length === 0 || !field || (field.kind !== undefined && field.kind !== 'text')) {
        throw new Error(`Invalid text replacement in ${file.sourcePath}.`)
      }
    }
  }

  for (const inclusion of preset.inclusions ?? []) {
    if (!templateIds.has(inclusion.templateId)) {
      throw new Error(`File inclusion references unknown template ${inclusion.templateId}.`)
    }
    if (
      inclusion.mode !== 'files' &&
      inclusion.mode !== 'all'
    ) {
      throw new Error('File inclusion mode must be files or all.')
    }
    if (inclusion.includeUnchanged !== undefined && typeof inclusion.includeUnchanged !== 'boolean') {
      throw new Error('File inclusion includeUnchanged must be boolean.')
    }
    const paths = inclusion.paths ?? []
    if (
      (inclusion.mode === 'files' && paths.length === 0) ||
      (inclusion.mode === 'all' && paths.length !== 0) ||
      new Set(paths).size !== paths.length
    ) {
      throw new Error('File inclusion paths do not match its inclusion mode.')
    }
    for (const path of paths) validateArchivePath(path)

    if (inclusion.when && !isValidPresetCondition(preset, inclusion.when)) {
      throw new Error('File inclusion condition must reference a valid form field or computed parameter and a matching value.')
    }

    const editedPaths = new Set<string>()
    for (const fileEdits of inclusion.parameterEdits ?? []) {
      validateArchivePath(fileEdits.path)
      const pathKey = fileEdits.path.toLocaleLowerCase('en-US')
      if (
        (inclusion.mode === 'files' && !paths.includes(fileEdits.path)) ||
        !Array.isArray(fileEdits.params) ||
        fileEdits.params.length === 0 ||
        editedPaths.has(pathKey)
      ) {
        throw new Error('File parameter edit must have a unique included path and non-empty block list.')
      }
      editedPaths.add(pathKey)

      const editedBlocks = new Set<string>()
      for (const rule of fileEdits.params) {
        const ids = Array.isArray(rule.block) ? rule.block : [rule.block]
        if (!ids.length || !['edit', 'add', 'replace', 'remove'].includes(rule.action ?? 'edit')) {
          throw new Error(`Invalid block operation for ${fileEdits.path}.`)
        }
        for (const id of ids) {
          if (!validBlockId(id) || editedBlocks.has(id)) {
            throw new Error(`File parameter edit for ${fileEdits.path} must have unique blocks.`)
          }
          editedBlocks.add(id)
        }
        if (rule.action === 'remove') {
          if (rule.params !== undefined) throw new Error('Removed blocks cannot have parameters.')
          continue
        }
        const complete = rule.action === 'add' || rule.action === 'replace'
        if (
          (complete && (typeof rule.block !== 'string' || typeof rule.type !== 'string' ||
            !/^[A-Za-z_]\w*(?:::\w+)*$/.test(rule.type))) ||
          (rule.action === 'add' && (!validBlockId(rule.after) || rule.after === rule.block)) ||
          !Array.isArray(rule.params) || (!complete && !rule.params.length)
        ) {
          throw new Error(`Invalid block definition for ${rule.block} in ${fileEdits.path}.`)
        }
        validateParameterEdits(preset, rule.params, complete, `${fileEdits.path}, block ${rule.block}`)
      }
    }
  }
}

function isValidPresetCondition(preset: Preset, condition: PresetCondition): boolean {
  return condition.parameterName !== undefined
    ? isValidComputedCondition(condition, preset.computedParameters ?? [])
    : isValidSettingCondition(preset, condition)
}

function isValidSettingCondition(preset: Preset, condition: SettingCondition): boolean {
  if (condition.parameterName !== undefined) return false
  const field = preset.fields.find((item) => item.id === condition.fieldId)
  if (!field) return false
  const { equals } = condition
  if (field.kind === 'checkbox') return typeof equals === 'boolean'
  if (typeof equals !== 'string') return false
  if (field.kind === 'select') return field.options.includes(equals)
  if (field.kind === 'resolution') return parseResolution(equals)?.join('x') === equals
  return equals.length <= field.maxLength
}

export function activeSettingFieldIds(
  preset: Preset,
  values: Readonly<Record<string, unknown>>,
): Set<string> {
  const fields = new Map(preset.fields.map((field) => [field.id, field]))
  const active = new Set<string>()
  const resolved = new Set<string>()
  const visiting = new Set<string>()

  function isActive(field: PresetField): boolean {
    if (resolved.has(field.id)) return active.has(field.id)
    if (visiting.has(field.id)) throw new Error(`Cyclic setting condition involving ${field.id}.`)
    visiting.add(field.id)

    const condition = field.when
    const controller = condition ? fields.get(condition.fieldId) : undefined
    if (!condition || (controller && isActive(controller))) {
      const value = controller && (Object.hasOwn(values, controller.id) ? values[controller.id] : initialSettingValue(controller))
      const comparable = controller?.kind === 'resolution' ? parseResolution(value)?.join('x') : value
      if (!condition || comparable === condition.equals) active.add(field.id)
    }

    visiting.delete(field.id)
    resolved.add(field.id)
    return active.has(field.id)
  }

  for (const field of preset.fields) isActive(field)
  return active
}

export function validateSettings(preset: Preset, settings: unknown): PresetSettings {
  if (settings === null || Array.isArray(settings) || typeof settings !== 'object') {
    throw new Error('Configuration has an invalid format.')
  }

  const values = settings as Record<string, unknown>
  const allowedFields = new Map(preset.fields.map((field) => [field.id, field]))
  if (Object.keys(values).some((fieldId) => !allowedFields.has(fieldId))) {
    throw new Error('Configuration contains an unknown field.')
  }

  const active = activeSettingFieldIds(preset, values)
  const validated: PresetSettings = {}
  for (const field of preset.fields) {
    if (!active.has(field.id)) continue
    const value = Object.hasOwn(values, field.id) ? values[field.id] : initialSettingValue(field)
    validated[field.id] = validateSettingValue(field, value)
  }
  validateExclusiveCheckboxes(preset, validated)
  return validated
}

export function validateExclusiveCheckboxes(
  preset: Preset,
  settings: PresetSettings,
  activeFields?: ReadonlySet<string>,
): void {
  const exclusiveSelections = new Set<string>()
  for (const field of preset.fields) {
    if (
      field.kind === 'checkbox' && field.exclusiveGroup && settings[field.id] === true &&
      (!activeFields || activeFields.has(field.id))
    ) {
      if (exclusiveSelections.has(field.exclusiveGroup)) {
        throw new Error('Only one option in this checkbox group can be selected.')
      }
      exclusiveSelections.add(field.exclusiveGroup)
    }
  }
}

export class InvalidResolutionError extends Error {}

export function validateSettingValue(
  field: PresetField,
  value: unknown,
): string | boolean {
  if (field.kind === 'checkbox') {
    if (typeof value !== 'boolean') {
      throw new Error(`${field.label} must be enabled or disabled.`)
    }
    return value
  }
  if (field.kind === 'resolution') {
    const dimensions = parseResolution(value)
    if (!dimensions) {
      throw new InvalidResolutionError(`${field.label}. Введите положительные целые ширину и высоту.`)
    }
    return dimensions.join('x')
  }
  if (field.kind === 'select') {
    if (typeof value !== 'string' || !field.options.includes(value)) {
      throw new Error(`${field.label} must be one of the configured options.`)
    }
  } else if (typeof value !== 'string' || value.length > field.maxLength) {
    throw new Error(`${field.label} must be ${field.maxLength} characters or fewer.`)
  }
  if (field.required && typeof value === 'string' && value.trim() === '') {
    throw new Error(`${field.label} is required.`)
  }
  return value
}

export function initialSettingValue(field: PresetField): string | boolean {
  return field.defaultValue ?? neutralSettingValue(field)
}

export function initialPresetSettings(preset: Preset): PresetSettings {
  return Object.fromEntries(preset.fields.map((field) => [field.id, initialSettingValue(field)]))
}

export function neutralSettingValue(field: PresetField): string | boolean {
  return field.kind === 'checkbox' ? false : ''
}
