import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Check, Copy, Download, FileJson, Upload, X } from 'lucide-react'
import { scriptFile } from '../calendar/integration'
import type { Calendar } from '../calendar/model'
import { defaultPath, download, embedTag, makeScript } from '../studio/export'
import { parseProject, projectLimit, serialize } from '../studio/project'

const message = (error: unknown) => error instanceof Error ? error.message : 'The file could not be opened.'

function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])
  return (
    <dialog ref={ref} className="modal" aria-labelledby={id}
      onCancel={event => { event.preventDefault(); close() }}
      onClick={event => { if (event.target === event.currentTarget) close() }}>
      <div className="modal-body">
        <header className="modal-title">
          <h2 id={id}>{title}</h2><button className="icon-button" type="button" aria-label="Close dialog" onClick={close}><X size={19} /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}

export function ExportDialog({ calendar, close }: { calendar: Calendar; close: () => void }) {
  const [path, setPath] = useState(defaultPath)
  const [target, setTarget] = useState('new-year-calendar')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const snippetId = useId()
  const code = useRef<HTMLTextAreaElement>(null)
  let tag = '', invalid = ''
  try { tag = embedTag(path, target) } catch (issue) { invalid = message(issue) }
  return (
    <Modal title="Export website calendar" close={close}>
      <p className="modal-note">Upload the JavaScript file and paste the markup where the calendar belongs. The file includes the design and door content.</p>
      <label className="field"><span>Script path on your site</span>
        <input value={path} spellCheck={false} onChange={event => { setPath(event.currentTarget.value); setStatus('') }} />
      </label>
      <label className="field"><span>Calendar element ID</span>
        <input value={target} spellCheck={false} onChange={event => { setTarget(event.currentTarget.value); setStatus('') }} />
      </label>
      <label className="field"><span id={snippetId}>HTML snippet</span><textarea aria-labelledby={snippetId} rows={4} ref={code} readOnly value={tag} spellCheck={false} /></label>
      {(invalid || error) && <p className="form-error" role="alert">{invalid || error}</p>}
      {status && <p className="modal-status" role="status">{status}</p>}
      <div className="modal-actions">
        <button type="button" className="button outline" disabled={!tag} onClick={async () => {
          try { await navigator.clipboard.writeText(tag); setStatus('HTML copied.') }
          catch { code.current?.focus(); code.current?.select(); setStatus('HTML selected. Use your keyboard to copy it.') }
        }}>{status === 'HTML copied.' ? <Check size={17} /> : <Copy size={17} />} Copy HTML</button>
        <button type="button" className="button gold" disabled={busy} onClick={async () => {
          setBusy(true)
          setError('')
          try { download(await makeScript(calendar), 'text/javascript;charset=utf-8', scriptFile); setStatus('Calendar downloaded.') }
          catch (issue) { setError(message(issue)) }
          finally { setBusy(false) }
        }}><Download size={17} /> {busy ? 'Preparing…' : 'Download JS'}</button>
      </div>
    </Modal>
  )
}

export function ProjectDialog({ calendar, close, open, onSave }: {
  calendar: Calendar; close: () => void; open: (calendar: Calendar) => void; onSave: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  return (
    <Modal title="Calendar project" close={close}>
      <button className="file-action" type="button" onClick={() => {
        download(serialize(calendar), 'application/json', 'new-year-calendar.json')
        onSave()
        close()
      }}><FileJson size={22} /><span><strong>Download project JSON</strong><small>Save settings, messages, and the uploaded cover.</small></span><Download size={16} /></button>
      <button className="file-action" type="button" onClick={() => input.current?.click()}>
        <Upload size={22} /><span><strong>Open project JSON</strong><small>Resume editing a saved calendar.</small></span>
      </button>
      <input ref={input} type="file" hidden accept=".json,application/json" aria-label="Open calendar project"
        onChange={async event => {
          const field = event.currentTarget
          const file = field.files?.[0]
          field.value = ''
          if (!file) return
          try {
            if (file.size > projectLimit) throw new Error('Use a project file up to 540 KB.')
            open(parseProject(await file.text()))
            close()
          } catch (issue) { setError(message(issue)) }
        }} />
      {error && <p className="form-error" role="alert">{error}</p>}
    </Modal>
  )
}
