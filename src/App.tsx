import { useEffect, useMemo, useRef, useState } from 'react'
import { IconPreview } from './IconPreview'
import { buildArchive, outputFileName, type BuildProgress } from './lib/archive'
import {
  activeSettingFieldIds,
  initialPresetSettings,
  initialSettingValue,
  type Preset,
  type PresetSettings,
  type PresetField,
} from './lib/preset'
import { neutralSettingValue } from './lib/preset'
import { lockedFieldIds, readPresetLock } from './lib/preset-lock'
import {
  createPresetUrl,
  createShareUrlFromCode,
  decodeSettingsCode,
  encodeSettingsCode,
  settingsCodeFromUrl,
  type DecodedSettingsCode,
} from './lib/settings-code'
import { makeOptional, unsupportedMod } from './lib/optional-mod'
import { PRESETS, type WorkshopPreset } from './lib/load-presets'
import ResolutionField from './ResolutionField'
import './App.css'

interface InitialState {
  presetId: string
  settings: PresetSettings
  newFieldIds: string[]
  error: string
}

function restoreSettings(preset: Preset, decoded: DecodedSettingsCode): PresetSettings {
  const settings = { ...decoded.settings }
  for (const fieldId of decoded.newFieldIds) {
    const field = preset.fields.find((item) => item.id === fieldId)
    if (field) settings[fieldId] = neutralSettingValue(field)
  }
  return settings
}

function getInitialState(presets: WorkshopPreset[]): InitialState {
  const params = new URLSearchParams(globalThis.location?.search ?? '')
  const presetId = params.get('preset')
  if (!presetId) {
    return {
      presetId: '',
      settings: {},
      newFieldIds: [],
      error: '',
    }
  }

  const preset = presets.find((item) => item.id === presetId)
  if (!preset) {
    return {
      presetId: '',
      settings: {},
      newFieldIds: [],
      error: `Пресет «${presetId}» не опубликован или больше недоступен.`,
    }
  }

  if ('supportedCategories' in preset) {
    return { presetId, settings: {}, newFieldIds: [], error: '' }
  }

  if (!params.get('config_code')) {
    return { presetId, settings: initialPresetSettings(preset), newFieldIds: [], error: '' }
  }

  try {
    const decoded = settingsCodeFromUrl(preset, globalThis.location.search)
    return {
      presetId,
      settings: restoreSettings(preset, decoded),
      newFieldIds: decoded.newFieldIds,
      error: '',
    }
  } catch (error) {
    return {
      presetId,
      settings: initialPresetSettings(preset),
      newFieldIds: [],
      error: error instanceof Error ? error.message : 'Не удалось прочитать настройки ссылки.',
    }
  }
}

function saveArchive(bytes: Uint8Array, filename: string): void {
  const content = new ArrayBuffer(bytes.byteLength)
  new Uint8Array(content).set(bytes)
  saveBlob(new Blob([content], { type: 'application/zip' }), filename)
}

function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
}

function SettingField({
  field,
  value,
  isNew,
  disabled,
  onChange,
}: {
  field: PresetField
  value: string | boolean
  isNew: boolean
  disabled: boolean
  onChange: (fieldId: string, value: string | boolean) => void
}) {
  if (field.kind === 'checkbox') {
    return (
      <label className="template-toggle" htmlFor={`field-${field.id}`}>
        <input
          id={`field-${field.id}`}
          type="checkbox"
          checked={value === true}
          disabled={disabled}
          onChange={(event) => onChange(field.id, event.target.checked)}
        />
        <span>{field.label}</span>
        {isNew && <b className="new-setting">Новое</b>}
      </label>
    )
  }

  if (field.kind === 'select') {
    return (
      <label className="field" htmlFor={`field-${field.id}`}>
        <span>{field.label}{isNew && <b className="new-setting">Новое</b>}</span>
        <select
          id={`field-${field.id}`}
          value={typeof value === 'string' ? value : ''}
          disabled={disabled}
          required={!disabled && field.required}
          onChange={(event) => onChange(field.id, event.target.value)}
        >
          {isNew && <option value="">Не выбрано</option>}
          {field.options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
    )
  }

  if (field.kind === 'resolution') {
    return (
      <ResolutionField
        field={field}
        value={typeof value === 'string' ? value : ''}
        isNew={isNew}
        disabled={disabled}
        onChange={(resolution) => onChange(field.id, resolution)}
      />
    )
  }

  return (
    <label className="field" htmlFor={`field-${field.id}`}>
      <span>{field.label}{!disabled && field.required && <b aria-hidden="true"> *</b>}{isNew && <b className="new-setting">Новое</b>}</span>
      <input
        id={`field-${field.id}`}
        value={typeof value === 'string' ? value : ''}
        maxLength={field.maxLength}
        disabled={disabled}
        required={!disabled && field.required}
        onChange={(event) => onChange(field.id, event.target.value)}
      />
      <small className="field-hint">До {field.maxLength} символов</small>
    </label>
  )
}

function updateAddress(presetId: string, code: string, lockLevel: number): void {
  const url = new URL(window.location.href)
  url.searchParams.set('preset', presetId)
  if (code) url.searchParams.set('config_code', code)
  else url.searchParams.delete('config_code')
  if (lockLevel) url.searchParams.set('lock', String(lockLevel))
  else url.searchParams.delete('lock')
  if (url.href !== window.location.href) {
    window.history.replaceState(window.history.state, '', url)
  }
}

function ShareField({ label, value }: { label: string; value: string }) {
  const [feedback, setFeedback] = useState<'copied' | 'manual' | null>(null)
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (feedback !== 'copied') return
    const timer = window.setTimeout(() => setFeedback(null), 2000)
    return () => window.clearTimeout(timer)
  }, [feedback])

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setFeedback('copied')
    } catch {
      input.current?.select()
      setFeedback('manual')
    }
  }

  return (
    <div className="settings-code-row">
      <label className="share-field">
        {label}
        <input ref={input} value={value} readOnly onFocus={(event) => event.currentTarget.select()} />
      </label>
      <button className="button button-secondary" type="button" onClick={copy} aria-live="polite">
        {feedback === 'copied' ? 'Скопировано ✓' : 'Копировать'}
      </button>
      {feedback === 'manual' && <span className="full-width" role="status">Скопируйте выделенный текст вручную.</span>}
    </div>
  )
}

function App() {
  const initial = useMemo(() => getInitialState(PRESETS), [])
  const [presetId, setPresetId] = useState(initial.presetId)
  const [lock, setLock] = useState(() => {
    const requested = readPresetLock(new URLSearchParams(window.location.search))
    if (!initial.presetId) return { level: 0, fieldLevel: 0 }
    return initial.error ? { ...requested, fieldLevel: 0 } : requested
  })
  const [settings, setSettings] = useState(initial.settings)
  const [settingsEdited, setSettingsEdited] = useState(false)
  const [error, setError] = useState(initial.error)
  const [notice, setNotice] = useState('')
  const [building, setBuilding] = useState(false)
  const [progress, setProgress] = useState<BuildProgress | null>(null)
  const [newFieldIds, setNewFieldIds] = useState<string[]>(initial.newFieldIds)
  const [panel, setPanel] = useState<'import' | 'share' | null>(null)
  const [draft, setDraft] = useState('')
  const [importError, setImportError] = useState('')
  const [importNotice, setImportNotice] = useState('')
  const importButton = useRef<HTMLButtonElement>(null)

  const [file, setFile] = useState<File | null>(null)
  const selected = PRESETS.find((item) => item.id === presetId)
  const preset = selected && 'templates' in selected ? selected : null
  const optional = selected && 'supportedCategories' in selected ? selected : null
  const { activeFields, currentSettingsCode } = useMemo(() => {
    if (!preset) return { activeFields: new Set<string>(), currentSettingsCode: '' }
    const activeFields = activeSettingFieldIds(preset, settings)
    try {
      return { activeFields, currentSettingsCode: encodeSettingsCode(preset, settings) }
    } catch {
      return { activeFields, currentSettingsCode: '' }
    }
  }, [preset, settings])
  const lockedFields = preset ? lockedFieldIds(preset, settings, lock.fieldLevel) : new Set<string>()
  const configurationLocked = Boolean(preset && lock.fieldLevel)
  const shareUrl = currentSettingsCode
    ? createShareUrlFromCode(presetId, currentSettingsCode, undefined, lock.level)
    : ''
  const canBuild = !building && Boolean(preset || (optional && file))

  useEffect(() => {
    if (settingsEdited) updateAddress(presetId, currentSettingsCode, lock.level)
  }, [settingsEdited, presetId, currentSettingsCode, lock.level])

  function selectPreset(nextPresetId: string, nextLock = lock): void {
    if (lock.level && nextPresetId !== presetId) return
    const nextPreset = PRESETS.find((item) => item.id === nextPresetId)
    if (!nextPreset) return

    updateAddress(nextPreset.id, '', nextLock.level)
    setLock(nextLock)
    setSettingsEdited(false)

    setPresetId(nextPreset.id)
    if (panel === 'share') setPanel(null)
    setImportError('')
    setFile(null)
    setSettings('templates' in nextPreset ? initialPresetSettings(nextPreset) : {})
    setNewFieldIds([])
    setError('')
    setNotice('')
    setImportNotice('')
    setProgress(null)
  }

  function updateField(fieldId: string, value: string | boolean): void {
    if (lockedFields.has(fieldId)) return
    setSettingsEdited(true)
    const changedField = preset?.fields.find((field) => field.id === fieldId)
    setSettings((current) => {
      const next = { ...current, [fieldId]: value }
      if (
        preset &&
        changedField?.kind === 'checkbox' &&
        changedField.exclusiveGroup &&
        value === true
      ) {
        for (const field of preset.fields) {
          if (
            field.kind === 'checkbox' &&
            field.exclusiveGroup === changedField.exclusiveGroup &&
            !lockedFields.has(field.id) &&
            field.id !== fieldId
          ) {
            next[field.id] = false
          }
        }
      }
      return next
    })
    setNewFieldIds((current) => current.filter((id) => id !== fieldId))
    setError('')
    setNotice('')
    setImportNotice('')
  }

  function closeImport() {
    setPanel(null)
    setDraft('')
    setImportError('')
    importButton.current?.focus()
  }

  function applyImport() {
    if (configurationLocked) return
    const value = draft.trim()
    let target = selected
    let code = value
    let nextLock = lock
    if (/^https?:\/\//i.test(value) || value.startsWith('?')) {
      const url = URL.parse(value, window.location.href)
      target = PRESETS.find((item) => item.id === url?.searchParams.get('preset'))
      if (!url || !target) {
        setImportError('Проверьте ссылку. Не удалось найти пресет.')
        return
      }
      if (lock.level && target !== selected) {
        setImportError('По этой ссылке можно загрузить настройки только выбранного пресета.')
        return
      }
      const importedLock = readPresetLock(url.searchParams)
      if (importedLock.level) nextLock = importedLock
      if (!url.searchParams.get('config_code')) {
        if (target !== optional) selectPreset(target.id, nextLock)
        else {
          setLock(nextLock)
          updateAddress(target.id, '', nextLock.level)
        }
        setImportNotice('Пресет загружен')
        closeImport()
        return
      }
      code = url.searchParams.get('config_code') ?? ''
      if ('supportedCategories' in target) {
        setImportError('У этого пресета нет настроек. Проверьте ссылку.')
        return
      }
    }
    if (!target || !('templates' in target)) {
      setImportError('Выберите пресет с настройками и нажмите «Применить».')
      return
    }

    let decoded: DecodedSettingsCode
    try {
      decoded = decodeSettingsCode(target, code)
    } catch {
      setImportError('Не удалось применить настройки. Проверьте код и выбранный пресет.')
      return
    }
    setLock(nextLock)
    setPresetId(target.id)
    setSettings(restoreSettings(target, decoded))
    setNewFieldIds(decoded.newFieldIds)
    setSettingsEdited(true)
    setFile(null)
    setProgress(null)
    setError('')
    setNotice('')
    setImportNotice(decoded.newFieldIds.length
      ? 'Настройки загружены. Заполните новые поля.'
      : 'Настройки загружены')
    closeImport()
  }

  async function createMod(): Promise<void> {
    if (optional && file) {
      setBuilding(true)
      setError('')
      setNotice('')
      try {
        const archive = await makeOptional(file, optional.supportedCategories)
        if (archive === null) {
          setNotice('данный мод уже опциональный')
          return
        }
        saveBlob(archive, file.name.replace(/(\.[^.]+)$/, '_optional$1'))
        setNotice('Готово. Копия мода скачивается.')
      } catch {
        setError(unsupportedMod)
      } finally {
        setBuilding(false)
      }
      return
    }
    if (!preset) return
    setBuilding(true)
    setError('')
    setNotice('')
    setProgress({ message: 'Проверяем настройки', completed: 0, total: preset.templates.length + 1 })

    try {
      const configCode = encodeSettingsCode(preset, settings)
      const archive = await buildArchive(preset, settings, { onProgress: setProgress })
      saveArchive(archive, outputFileName(preset, configCode))
      setProgress({
        message: 'Архив скачан',
        completed: preset.templates.length + 1,
        total: preset.templates.length + 1,
      })
      setNotice('Готово. Архив собран в браузере и не отправлялся на сервер.')
    } catch (buildError) {
      setError(buildError instanceof Error ? buildError.message : 'Не удалось собрать архив.')
      setProgress(null)
    } finally {
      setBuilding(false)
    }
  }

  const progressPercent = progress
    ? Math.min(100, Math.round((progress.completed / Math.max(progress.total, 1)) * 100))
    : 0

  return (
    <main className="app-shell">
      <section className="intro">
        <p className="eyebrow">
          <span>EURO TRUCK SIMULATOR 2</span>
          <span>AMERICAN TRUCK SIMULATOR</span>
        </p>
        <h1>Настрой себе <span>мод</span></h1>
        <p className="intro-copy">Выбери пресет, настрой параметры и скачай готовый мод.</p>
      </section>

      <section className="builder-card" aria-label="Конструктор модов">
        <h2 className="card-heading">Параметры сборки</h2>

        {PRESETS.length === 0 ? (
          <div className="empty-state" role="status">
            <span className="empty-icon" aria-hidden="true">+</span>
            <div>
              <h3>Пока нет опубликованных пресетов</h3>
              <p>
                Добавьте администраторский пресет с URL ZIP-шаблона и SHA-256 в
                <code> src/presets/*.preset.ts</code>. Готовые архивы собираются в браузере и не отправляются на сервер.
              </p>
            </div>
          </div>
        ) : (
          <div className="form-grid">
            <div className="field full-width">
              <label htmlFor="preset">Пресет</label>
              <div className="preset-row">
                <select id="preset" disabled={building || lock.level > 0} value={presetId} onChange={(event) => selectPreset(event.target.value)}>
                  <option value="" disabled>Выберите пресет</option>
                  {PRESETS.map((item) => (
                    <option key={item.id} value={item.id}>{item.name} · v{item.version}</option>
                  ))}
                </select>
                <button
                  ref={importButton}
                  className="button button-secondary"
                  type="button"
                  disabled={building || configurationLocked}
                  aria-expanded={panel === 'import'}
                  aria-controls="import-settings"
                  onClick={() => {
                    if (panel === 'import') closeImport()
                    else {
                      setImportNotice('')
                      setPanel('import')
                    }
                  }}
                >
                  Ввести код
                </button>
              </div>
              {lock.level > 0 && (
                <small>
                  {configurationLocked
                    ? `Пресет закреплён. Уровень блокировки настроек — ${lock.fieldLevel}.`
                    : 'Пресет закреплён ссылкой.'}
                </small>
              )}
              {panel === 'import' && (
                <form
                  id="import-settings"
                  className="import-settings"
                  onSubmit={(event) => {
                    event.preventDefault()
                    if (!building && draft.trim()) applyImport()
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') closeImport()
                  }}
                >
                  <label htmlFor="settings-input">Код настроек или ссылка</label>
                  <input
                    id="settings-input"
                    autoFocus
                    value={draft}
                    onChange={(event) => {
                      setDraft(event.target.value)
                      setImportError('')
                    }}
                    placeholder="Вставьте код или ссылку"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    aria-invalid={Boolean(importError)}
                    aria-describedby={importError ? 'settings-code-error' : undefined}
                  />
                  {importError && <p className="settings-code-error" id="settings-code-error" role="alert">{importError}</p>}
                  <div className="import-actions">
                    <button className="button button-secondary" type="button" onClick={closeImport}>Отмена</button>
                    <button className="button button-secondary" type="submit" disabled={building || !draft.trim()}>Применить</button>
                  </div>
                </form>
              )}
              {importNotice && <span className="import-notice" role="status">{importNotice}</span>}
              {selected && <small>{selected.description}</small>}
            </div>

            {optional && (
              <label className="field full-width">
                <span>Файл мода (.zip или .scs)</span>
                <input
                  type="file"
                  accept=".zip,.scs"
                  disabled={building}
                  onChange={(event) => {
                    setFile(event.target.files?.[0] ?? null)
                    setImportNotice('')
                    setError('')
                    setNotice('')
                  }}
                />
              </label>
            )}

            {preset?.fields.map((field) => (
              <SettingField
                key={`${preset.id}:${field.id}`}
                field={field}
                value={Object.hasOwn(settings, field.id) ? settings[field.id] : initialSettingValue(field)}
                isNew={newFieldIds.includes(field.id)}
                disabled={!activeFields.has(field.id) || lockedFields.has(field.id)}
                onChange={updateField}
              />
            ))}
            {preset?.iconSource.layers && (
              <IconPreview key={preset.id} preset={preset} settings={settings} />
            )}
          </div>
        )}

        {error && <div className="alert error-alert" role="alert">{error}</div>}
        {notice && <div className="alert notice-alert" role="status">{notice}</div>}

        {progress && (
          <div className="progress-panel" aria-live="polite">
            <div className="progress-copy">
              <span>{progress.message}</span>
              <span>{progressPercent}%</span>
            </div>
            <progress value={progressPercent} max={100} aria-label="Прогресс сборки" />
          </div>
        )}

        {selected && (
          <div className="action-row">
            <button
              className="button button-secondary"
              type="button"
              aria-expanded={panel === 'share'}
              aria-controls="share-settings"
              onClick={() => setPanel(panel === 'share' ? null : 'share')}
            >
              Поделиться
            </button>
            <button className="button button-primary" type="button" onClick={createMod} disabled={!canBuild}>
              {building ? 'Собираем архив…' : optional ? 'Скачать опциональный мод' : 'Собрать и скачать мод (.scs)'}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        )}

        {selected && panel === 'share' && (
          <section id="share-settings" className="settings-code-panel" aria-label="Поделиться">
            {preset && (currentSettingsCode ? (
              <>
                <ShareField key={shareUrl} label="Ссылка с текущими настройками" value={shareUrl} />
                <ShareField key={currentSettingsCode} label="Код настроек" value={currentSettingsCode} />
              </>
            ) : (
              <span role="status">Заполните обязательные поля, чтобы поделиться настройками.</span>
            ))}
            <ShareField label={preset ? 'Ссылка на пресет без настроек' : 'Ссылка на пресет'} value={createPresetUrl(presetId, undefined, lock.level)} />
          </section>
        )}
      </section>
    </main>
  )
}

export default App
