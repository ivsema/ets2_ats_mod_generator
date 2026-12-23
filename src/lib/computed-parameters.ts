import {
  evaluateArithmeticExpression,
  getExpressionIdentifiers,
  parseNumericValue,
} from './expression'
import type {
  ComputedCondition,
  ComputedParameter,
  ComputedValue,
  Preset,
  PresetCondition,
  PresetField,
  PresetSettings,
} from './preset'
import { parseResolution } from './resolution'

const fieldReferencePattern = /^([A-Za-z_][A-Za-z0-9_-]*)(?:\[(\d+)\])?$/
const ratioPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+):[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/

function splitFieldReference(identifier: string): { id: string; component?: number } {
  const match = fieldReferencePattern.exec(identifier)
  if (!match) throw new Error(`Invalid expression identifier: ${identifier}.`)
  return {
    id: match[1],
    component: match[2] === undefined ? undefined : Number(match[2]),
  }
}

function resolveFieldValue(
  field: PresetField,
  settings: PresetSettings,
  identifier: string,
): number {
  const { component } = splitFieldReference(identifier)
  const value = settings[field.id]
  if (typeof value !== 'string') {
    throw new Error(`Setting ${field.id} is not a numeric value.`)
  }

  if (component !== undefined) {
    if (component !== 0 && component !== 1) {
      throw new Error(`Setting ${field.id} supports only components [0] and [1].`)
    }
    if (field.kind === 'resolution') {
      const dimensions = parseResolution(value)
      if (!dimensions) throw new Error(`Setting ${field.id} does not contain a valid resolution.`)
      return dimensions[component]
    }
    if (field.kind !== 'select' || !ratioPattern.test(value)) {
      throw new Error(`Setting ${field.id} does not contain a numeric ratio.`)
    }
    const parts = value.split(':')
    return parseNumericValue(parts[component], `Setting ${field.id}[${component}]`)
  }
  return parseNumericValue(value, `Setting ${field.id}`)
}

function fieldSupportsComponents(field: PresetField): boolean {
  return field.kind === 'resolution' ||
    (field.kind === 'select' && field.options.every((option) => ratioPattern.test(option)))
}

export function isValidComputedCondition(
  condition: ComputedCondition,
  parameters: readonly ComputedParameter[],
): boolean {
  const parameter = parameters.find(({ name }) => name === condition.parameterName)
  return parameter !== undefined && condition.fieldId === undefined &&
    (typeof parameter.value === 'boolean'
      ? typeof condition.equals === 'boolean'
      : Number.isFinite(condition.equals))
}

export function matchesPresetCondition(
  condition: PresetCondition | undefined,
  settings: PresetSettings,
  globals: Readonly<Record<string, ComputedValue>>,
): boolean {
  if (!condition) return true
  const { parameterName, fieldId, equals } = condition
  return parameterName !== undefined
    ? Object.hasOwn(globals, parameterName) && globals[parameterName] === equals
    : settings[fieldId] === equals
}

export function validateComputedParameters(preset: Preset): void {
  const parameters = preset.computedParameters ?? []
  if (!Array.isArray(parameters)) {
    throw new Error('Computed parameters must be an array.')
  }

  const names = new Set<string>()
  for (const parameter of parameters) {
    if (
      !parameter ||
      typeof parameter.name !== 'string' ||
      !/^[A-Za-z_][A-Za-z0-9_]*$/.test(parameter.name) ||
      (parameter.expression === undefined
        ? typeof parameter.value !== 'boolean' && !Number.isFinite(parameter.value)
        : typeof parameter.expression !== 'string' || parameter.value !== undefined) ||
      names.has(parameter.name) ||
      preset.fields.some((field) => field.id === parameter.name)
    ) {
      throw new Error('Computed parameter must have a unique valid name and either an expression or a finite number or boolean value.')
    }
    names.add(parameter.name)
  }

  const availableGlobals: ComputedParameter[] = []
  for (const parameter of parameters) {
    if (parameter.when?.parameterName !== undefined &&
      !isValidComputedCondition(parameter.when, availableGlobals)) {
      throw new Error(`Condition for computed parameter ${parameter.name} must reference an earlier computed parameter and a matching value.`)
    }

    for (const identifier of parameter.expression === undefined ? [] : getExpressionIdentifiers(parameter.expression)) {
      const { id, component } = splitFieldReference(identifier)
      const field = preset.fields.find((item) => item.id === id)
      if (field) {
        if (component !== undefined && !fieldSupportsComponents(field)) {
          throw new Error(`Setting ${id} does not support ratio components.`)
        }
        continue
      }

      if (names.has(id)) {
        if (component !== undefined) {
          throw new Error(`Computed parameter ${id} cannot have a ratio component.`)
        }
        const previous = availableGlobals.find(({ name }) => name === id)
        if (!previous) {
          throw new Error(
            `Computed parameter ${parameter.name} must reference earlier globals only; ${id} is not available yet.`,
          )
        }
        if (typeof previous.value === 'boolean') {
          throw new Error(`Computed parameter ${id} is boolean and cannot be used in arithmetic.`)
        }
        continue
      }
      throw new Error(`Unknown variable ${identifier} in computed parameter ${parameter.name}.`)
    }

    if (parameter.expression !== undefined) evaluateArithmeticExpression(parameter.expression, () => 1)
    availableGlobals.push(parameter)
  }
}

export function resolveSettingNumber(
  preset: Preset,
  settings: PresetSettings,
  identifier: string,
): number {
  const { id } = splitFieldReference(identifier)
  const field = preset.fields.find((item) => item.id === id)
  if (!field) throw new Error(`Unknown setting ${id}.`)
  return resolveFieldValue(field, settings, identifier)
}

export function computeGlobalParameters(
  preset: Preset,
  settings: PresetSettings,
): Record<string, ComputedValue> {
  const computed: Record<string, ComputedValue> = Object.create(null) as Record<string, ComputedValue>
  for (const parameter of preset.computedParameters ?? []) {
    if (!matchesPresetCondition(parameter.when, settings, computed)) continue
    computed[parameter.name] = parameter.value ?? evaluateArithmeticExpression(
      parameter.expression,
      (identifier) => resolveNumericIdentifier(preset, settings, computed, () => {
        throw new Error(`Unknown variable ${identifier} in computed parameter ${parameter.name}.`)
      }, identifier),
    )
  }
  return computed
}

export function resolveNumericIdentifier(
  preset: Preset,
  settings: PresetSettings,
  globals: Readonly<Record<string, ComputedValue>>,
  resolveLocalParameter: (name: string) => number,
  identifier: string,
): number {
  const { id, component } = splitFieldReference(identifier)
  if (Object.hasOwn(globals, id)) {
    if (component !== undefined) {
      throw new Error(`Computed parameter ${id} cannot have a ratio component.`)
    }
    const value = globals[id]
    if (typeof value !== 'number') {
      throw new Error(`Computed parameter ${id} is boolean and cannot be used in arithmetic.`)
    }
    return value
  }
  if (preset.computedParameters?.some((parameter) => parameter.name === id)) {
    throw new Error(`Computed parameter ${id} is inactive.`)
  }
  if (preset.fields.some((field) => field.id === id)) {
    return resolveSettingNumber(preset, settings, identifier)
  }
  if (component !== undefined) {
    throw new Error(`Local parameter ${id} cannot have a ratio component.`)
  }
  return resolveLocalParameter(id)
}
