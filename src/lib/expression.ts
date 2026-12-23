export type NumericResolver = (identifier: string) => number

type Operator = '+' | '-' | '*' | '/' | '(' | ')'

type Token =
  | { kind: 'number'; value: number }
  | { kind: 'identifier'; value: string }
  | { kind: 'operator'; value: Operator }

const numericLiteralPattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/

function tokenize(expression: string): Token[] {
  if (typeof expression !== 'string' || expression.trim() === '' || expression.length > 500) {
    throw new Error('Arithmetic expression must contain 1 to 500 characters.')
  }

  const tokens: Token[] = []
  let remaining = expression
  let offset = 0
  while (remaining.length > 0) {
    const whitespace = /^\s+/.exec(remaining)
    if (whitespace) {
      offset += whitespace[0].length
      remaining = remaining.slice(whitespace[0].length)
      continue
    }

    const number = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(remaining)
    if (number) {
      const value = Number(number[0])
      if (!Number.isFinite(value)) {
        throw new Error(`Arithmetic expression has a non-finite number at position ${offset}.`)
      }
      tokens.push({ kind: 'number', value })
      offset += number[0].length
      remaining = remaining.slice(number[0].length)
      continue
    }

    const identifier = /^[A-Za-z_][A-Za-z0-9_-]*(?:\[\d+\])?/.exec(remaining)
    if (identifier) {
      tokens.push({ kind: 'identifier', value: identifier[0] })
      offset += identifier[0].length
      remaining = remaining.slice(identifier[0].length)
      continue
    }

    const operator = /^[+\-*/()]/.exec(remaining)
    if (operator) {
      tokens.push({ kind: 'operator', value: operator[0] as Operator })
      offset += operator[0].length
      remaining = remaining.slice(1)
      continue
    }

    throw new Error(`Invalid arithmetic expression at position ${offset}.`)
  }
  return tokens
}

function checked(value: number): number {
  if (!Number.isFinite(value)) {
    throw new Error('Arithmetic expression produced a non-finite result.')
  }
  return value
}

export function evaluateArithmeticExpression(
  expression: string,
  resolve: NumericResolver,
): number {
  const tokens = tokenize(expression)
  let position = 0
  const current = () => tokens[position]
  const takeOperator = (operator: Operator): boolean => {
    const token = current()
    if (token?.kind !== 'operator' || token.value !== operator) return false
    position += 1
    return true
  }

  const parsePrimary = (): number => {
    const token = current()
    if (!token) throw new Error('Arithmetic expression ends unexpectedly.')
    if (token.kind === 'number') {
      position += 1
      return token.value
    }
    if (token.kind === 'identifier') {
      position += 1
      return checked(resolve(token.value))
    }
    if (takeOperator('(')) {
      const value = parseSum()
      if (!takeOperator(')')) throw new Error('Arithmetic expression has an unmatched parenthesis.')
      return value
    }
    throw new Error('Arithmetic expression expected a number, variable, or parenthesized expression.')
  }

  const parseUnary = (): number => {
    if (takeOperator('+')) return parseUnary()
    if (takeOperator('-')) return checked(-parseUnary())
    return parsePrimary()
  }

  const parseProduct = (): number => {
    let value = parseUnary()
    while (true) {
      if (takeOperator('*')) {
        value = checked(value * parseUnary())
      } else if (takeOperator('/')) {
        const divisor = parseUnary()
        if (divisor === 0) throw new Error('Arithmetic expression divides by zero.')
        value = checked(value / divisor)
      } else {
        return value
      }
    }
  }

  function parseSum(): number {
    let value = parseProduct()
    while (true) {
      if (takeOperator('+')) {
        value = checked(value + parseProduct())
      } else if (takeOperator('-')) {
        value = checked(value - parseProduct())
      } else {
        return value
      }
    }
  }

  const value = parseSum()
  if (position !== tokens.length) {
    throw new Error('Arithmetic expression contains unexpected trailing input.')
  }
  return checked(value)
}

export function getExpressionIdentifiers(expression: string): string[] {
  return tokenize(expression)
    .filter((token): token is Extract<Token, { kind: 'identifier' }> =>
      token.kind === 'identifier',
    )
    .map((token) => token.value)
}

export function parseNumericValue(value: string, context: string): number {
  const trimmed = value.trim()
  if (!numericLiteralPattern.test(trimmed)) {
    throw new Error(`${context} must be a finite numeric value.`)
  }
  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed)) throw new Error(`${context} must be a finite numeric value.`)
  return parsed
}
