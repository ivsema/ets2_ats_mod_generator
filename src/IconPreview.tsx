import { useEffect, useMemo, useState } from 'react'
import { createIconPreview } from './lib/archive'
import { InvalidResolutionError, type Preset, type PresetSettings } from './lib/preset'

export function IconPreview({ preset, settings }: { preset: Preset; settings: PresetSettings }) {
  const render = useMemo(() => createIconPreview(preset), [preset])
  const [url, setUrl] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    let preview = ''
    const timer = setTimeout(async () => {
      try {
        const bytes = await render(settings)
        if (cancelled) return
        preview = URL.createObjectURL(new Blob([bytes.slice()], { type: 'image/jpeg' }))
        setUrl(preview)
        setError('')
      } catch (reason) {
        if (!cancelled) {
          setUrl('')
          setError(reason instanceof InvalidResolutionError
            ? 'Укажите ширину и высоту.'
            : reason instanceof Error ? reason.message : 'Не удалось создать иконку.')
        }
      }
    }, 180)
    return () => {
      cancelled = true
      clearTimeout(timer)
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [render, settings])

  return (
    <div className="full-width icon-preview">
      {url ? <img src={url} alt="Иконка мода" width="276" height="162" /> :
        <span role="status">{error
          ? <>Предпросмотр недоступен. <strong>{error}</strong></>
          : 'Готовим иконку…'}</span>}
    </div>
  )
}
