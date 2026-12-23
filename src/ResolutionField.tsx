import { useState } from 'react'
import { detectAspectRatio } from './lib/detect-resolution'
import type { ResolutionPresetField } from './lib/preset'
import { MAX_DIMENSION_DIGITS } from './lib/resolution'

export default function ResolutionField({ field, value, isNew, disabled, onChange }: {
  field: ResolutionPresetField
  value: string
  isNew: boolean
  disabled: boolean
  onChange: (value: string) => void
}) {
  const [width, height = ''] = value.split('x')
  const ratio = detectAspectRatio(value)
  const [message, setMessage] = useState('')

  function autoDetect() {
    const { width, height } = window.screen
    const detected = detectAspectRatio(`${width}x${height}`)
    if (!detected) {
      setMessage('Не удалось определить соотношение сторон. Введите разрешение вручную.')
      return
    }
    setMessage('')
    onChange(detected)
  }

  function dimensionInput(axis: 'width' | 'height') {
    const isWidth = axis === 'width'
    return (
      <input
        id={`field-${field.id}-${axis}`}
        aria-label={isWidth ? 'Ширина' : 'Высота'}
        inputMode="numeric"
        pattern="[0-9]+"
        maxLength={MAX_DIMENSION_DIGITS}
        required={!disabled}
        value={isWidth ? width : height}
        onChange={(event) => {
          const next = event.target.value
          if (!/^\d*$/.test(next)) return
          setMessage('')
          onChange(isWidth ? `${next}x${height}` : `${width}x${next}`)
        }}
      />
    )
  }

  return (
    <fieldset className="field resolution-field" disabled={disabled}>
      <legend>{field.label}{!disabled && <b aria-hidden="true"> *</b>}{isNew && <b className="new-setting">Новое</b>}</legend>
      <div className="resolution-inputs">
        {dimensionInput('width')}
        <span aria-hidden="true">×</span>
        {dimensionInput('height')}
        {!disabled && ratio && <output>= {ratio.replace('x', ':')}</output>}
      </div>
      <button className="button button-secondary" type="button" onClick={autoDetect}>
        Определить соотношение сторон (экспериментально)
      </button>
      {!disabled && (message || !ratio) && (
        <small role="status">
          {message || 'Введите разрешение в пикселях или определите пропорции экрана автоматически.'}
        </small>
      )}
    </fieldset>
  )
}
