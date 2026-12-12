import { useEffect, useMemo, useState } from 'react'
import { Download, FolderOpen } from 'lucide-react'
import { dateValid, zoneValid } from './calendar/date'
import { normalize, safeLink } from './calendar/model'
import { loadDraft, saveDraft } from './studio/project'
import { Inspector, type Panel } from './ui/Inspector'
import { Preview } from './ui/Preview'
import { ExportDialog, ProjectDialog } from './ui/Dialogs'

export default function App() {
  const [draft, setDraft] = useState(loadDraft)
  const calendar = useMemo(() => normalize(draft), [draft])
  const [panel, setPanel] = useState<Panel>('doors')
  const [index, setIndex] = useState(() => Math.min(3, draft.count - 1))
  const [revision, setRevision] = useState(0)
  const [dialog, setDialog] = useState<'project' | 'export' | null>(null)
  const [notice, setNotice] = useState('')
  const canExport = dateValid(draft.start) && zoneValid(draft.timezone) && draft.doors.slice(0, calendar.count)
    .every(door => (!door.url.trim() || safeLink(door.url)) && (!door.date || dateValid(door.date)))

  useEffect(() => {
    if (!canExport) return
    const save = () => {
      try { saveDraft(calendar) }
      catch { setNotice('Browser storage is unavailable. Download the project JSON to keep your work.') }
    }
    const timer = window.setTimeout(save, 320)
    window.addEventListener('pagehide', save)
    return () => { window.clearTimeout(timer); window.removeEventListener('pagehide', save) }
  }, [calendar, canExport])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 4300)
    return () => window.clearTimeout(timer)
  }, [notice])

  return (
    <>
      <header className="top-bar">
        <div className="bar-inner">
          <div className="brand">
            <img src={import.meta.env.BASE_URL + 'calendar.svg'} alt="" width="43" height="43" />
            <span>New Year Calendar <span>Studio</span></span>
          </div>
          <div className="top-actions">
            <button type="button" className="button outline" onClick={() => setDialog('project')}><FolderOpen size={17} /> Project</button>
            <button type="button" className="button gold" onClick={() => {
              if (canExport) setDialog('export')
              else setNotice('Check the calendar dates, time zone, and door links before exporting.')
            }}><Download size={17} /> Export code</button>
          </div>
        </div>
      </header>
      <main className="layout">
        <Preview key={revision} calendar={calendar} openDoor={door => { setIndex(door); setPanel('doors') }} />
        <Inspector calendar={calendar} draft={draft} update={setDraft} index={index} choose={setIndex}
          panel={panel} selectPanel={setPanel} />
      </main>
      <div className={notice ? 'notice visible' : 'notice'} role="status">{notice}</div>
      {dialog === 'export' && <ExportDialog calendar={calendar} close={() => setDialog(null)} />}
      {dialog === 'project' && <ProjectDialog calendar={calendar} close={() => setDialog(null)}
        open={next => { setDraft(next); setIndex(0); setPanel('doors'); setRevision(value => value + 1); setNotice('Calendar project opened.') }}
        onSave={() => setNotice('Calendar project downloaded.')} />}
    </>
  )
}
