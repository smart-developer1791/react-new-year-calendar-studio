import { useId, useRef, useState, type CSSProperties, type Dispatch, type SetStateAction } from 'react'
import { CalendarDays, DoorOpen, ImagePlus, Palette } from 'lucide-react'
import cover from '../calendar/winter-lodge.webp'
import { dateLabel, dateValid, zoneValid } from '../calendar/date'
import { maxDoors, palettes, safeLink, schedule, symbols, unlockDate, type Calendar, type Door } from '../calendar/model'
import { loadCover } from '../studio/image'

export type Panel = 'doors' | 'calendar' | 'appearance'
type Props = {
  calendar: Calendar
  draft: Calendar
  panel: Panel
  selectPanel: (panel: Panel) => void
  index: number
  choose: (index: number) => void
  update: Dispatch<SetStateAction<Calendar>>
}

const tabs = [
  { id: 'doors', name: 'Doors', Icon: DoorOpen },
  { id: 'calendar', name: 'Calendar', Icon: CalendarDays },
  { id: 'appearance', name: 'Style', Icon: Palette },
] as const

function Doors({ calendar, draft, index, choose, update }: Props) {
  const messageId = useId()
  const selected = Math.min(index, calendar.count - 1)
  const door = draft.doors[selected]
  const date = unlockDate(calendar, selected)
  function change(patch: Partial<Door>) {
    const doors = [...draft.doors]
    doors[selected] = { ...door, ...patch }
    update({ ...draft, doors })
  }

  return (
    <>
      <section className="inspector-section">
        <div className="section-title"><h2>Calendar doors</h2><span>{calendar.count} total</span></div>
        <div className="door-picker" role="group" aria-label="Choose a door">
          {schedule(calendar).map(day => (
            <button type="button" key={day.index} aria-label={`Edit door ${day.index + 1}, ${dateLabel(day.date)}`}
              aria-pressed={selected === day.index} onClick={() => choose(day.index)}>
              <strong>{String(day.index + 1).padStart(2, '0')}</strong>
              <small>{dateLabel(day.date)}</small>
            </button>
          ))}
        </div>
      </section>
      <section className="inspector-section door-content">
        <div className="section-title"><h2>Door {String(selected + 1).padStart(2, '0')}</h2><span>Opens {dateLabel(date)}</span></div>
        <label className="field"><span>Title</span>
          <input value={door.title} maxLength={90} onChange={event => change({ title: event.currentTarget.value })} />
        </label>
        <label className="field"><span id={messageId}>Message</span>
          <textarea aria-labelledby={messageId} value={door.message} rows={3} maxLength={520} onChange={event => change({ message: event.currentTarget.value })} />
        </label>
        <div className="fields-row">
          <label className="field"><span>Door symbol</span>
            <select value={door.symbol} onChange={event => change({ symbol: event.currentTarget.value as Door['symbol'] })}>
              {symbols.map(item => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}
            </select>
          </label>
          <div>
            <label className="field"><span>Unlock date</span>
              <input type="date" value={door.date || date} onChange={event => change({ date: event.currentTarget.value })} />
            </label>
            {door.date && <button className="text-button" type="button" onClick={() => change({ date: '' })}>Use calendar date</button>}
          </div>
        </div>
        <details className="link-settings">
          <summary>Optional link</summary>
          <label className="field"><span>Button label</span>
            <input value={door.linkText} maxLength={44} placeholder="Open gift"
              onChange={event => change({ linkText: event.currentTarget.value })} />
          </label>
          <label className="field"><span>Link address</span>
            <input value={door.url} maxLength={600} spellCheck={false} aria-invalid={Boolean(door.url.trim() && !safeLink(door.url))}
              placeholder="/winter-offer" onChange={event => change({ url: event.currentTarget.value })} />
          </label>
        </details>
      </section>
    </>
  )
}

function CalendarSettings({ calendar, draft, update }: Props) {
  const introductionId = useId()
  const change = (patch: Partial<Calendar>) => update({ ...draft, ...patch })
  const allDates = schedule(calendar).map(item => item.date).sort()
  return (
    <>
      <section className="inspector-section">
        <h2>Calendar text</h2>
        <label className="field"><span>Calendar title</span>
          <input value={draft.title} maxLength={80} onChange={event => change({ title: event.currentTarget.value })} />
        </label>
        <label className="field"><span id={introductionId}>Introduction</span>
          <textarea aria-labelledby={introductionId} rows={2} value={draft.description} maxLength={170} onChange={event => change({ description: event.currentTarget.value })} />
        </label>
      </section>
      <section className="inspector-section">
        <div className="section-title"><h2>Schedule</h2><span>{dateLabel(allDates[0])} – {dateLabel(allDates[allDates.length - 1])}</span></div>
        <label className="field"><span>First date</span>
          <input value={draft.start} type="date" aria-invalid={!dateValid(draft.start)}
            onChange={event => change({ start: event.currentTarget.value })} />
        </label>
        <label className="field"><span>Calendar time zone</span>
          <input value={draft.timezone} list="calendar-zones" maxLength={100} spellCheck={false}
            aria-invalid={!zoneValid(draft.timezone)} onChange={event => change({ timezone: event.currentTarget.value })} />
          <datalist id="calendar-zones">
            {['local', 'UTC', 'Europe/Berlin', 'Europe/London', 'Europe/Moscow', 'America/New_York', 'Asia/Tokyo'].map(zone => <option key={zone} value={zone} />)}
          </datalist>
        </label>
        <p className="hint">Use <code>local</code> for the visitor’s time zone, or enter an IANA zone.</p>
        <label className="field range-field"><span>Number of doors <output>{calendar.count}</output></span>
          <input type="range" min={1} max={maxDoors} value={draft.count}
            style={{ '--percent': (100 * (draft.count - 1) / (maxDoors - 1)) + '%' } as CSSProperties}
            onChange={event => change({ count: event.currentTarget.valueAsNumber })} />
        </label>
      </section>
    </>
  )
}

function Appearance({ draft, update }: Props) {
  const upload = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const source = draft.cover === 'none' ? '' : draft.cover || cover
  return (
    <>
      <section className="inspector-section">
        <h2>Calendar palette</h2>
        <div className="palette-options" role="group" aria-label="Calendar palettes">
          {palettes.map(item => (
            <button type="button" key={item.id} aria-pressed={draft.palette === item.id}
              onClick={() => update({ ...draft, palette: item.id })}>
              <span aria-hidden="true">{item.colors.map(color => <i key={color} style={{ backgroundColor: color }} />)}</span>{item.name}
            </button>
          ))}
        </div>
      </section>
      <section className="inspector-section">
        <h2>Cover photo</h2>
        <div className="photo-sample">{source ? <img src={source} alt="Calendar cover" /> : <span>Solid background</span>}</div>
        <input ref={upload} type="file" hidden accept="image/jpeg,image/png,image/webp,image/avif" aria-label="Upload calendar cover"
          onChange={async event => {
            const field = event.currentTarget
            const file = field.files?.[0]
            field.value = ''
            if (!file) return
            setBusy(true)
            setError('')
            try {
              const cover = await loadCover(file)
              update(previous => ({ ...previous, cover }))
            }
            catch (issue) { setError(issue instanceof Error ? issue.message : 'The photo could not be opened.') }
            finally { setBusy(false) }
          }} />
        <div className="photo-actions">
          <button type="button" className="button outline" onClick={() => upload.current?.click()} disabled={busy}>
            <ImagePlus size={16} /> {busy ? 'Preparing…' : 'Upload'}
          </button>
          {draft.cover !== '' && <button type="button" className="button outline" onClick={() => { update({ ...draft, cover: '' }); setError('') }}>Default</button>}
          {draft.cover !== 'none' && <button type="button" className="button outline" onClick={() => { update({ ...draft, cover: 'none' }); setError('') }}>Hide photo</button>}
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
      </section>
    </>
  )
}

export function Inspector(props: Props) {
  return (
    <aside className="inspector" aria-label="Calendar editor">
      <nav className="inspector-tabs" aria-label="Editor sections">
        {tabs.map(({ id, name, Icon }) => (
          <button type="button" key={id} aria-pressed={props.panel === id} onClick={() => props.selectPanel(id)}>
            <Icon size={16} aria-hidden="true" />{name}
          </button>
        ))}
      </nav>
      {props.panel === 'doors' ? <Doors {...props} /> :
        props.panel === 'calendar' ? <CalendarSettings {...props} /> : <Appearance {...props} />}
    </aside>
  )
}
