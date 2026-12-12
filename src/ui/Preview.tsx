import { useEffect, useRef, useState } from 'react'
import { Globe2, Minus, Monitor, Plus, Smartphone } from 'lucide-react'
import winterCover from '../calendar/winter-lodge.webp'
import { addDays, dateValid, today } from '../calendar/date'
import type { Calendar } from '../calendar/model'
import { mountCalendar, type CalendarWidget } from '../calendar/widget'

export function Preview({ calendar, openDoor }: { calendar: Calendar; openDoor: (index: number) => void }) {
  const view = useRef<HTMLDivElement>(null)
  const widget = useRef<CalendarWidget | undefined>(undefined)
  const current = useRef({ calendar, openDoor })
  current.current = { calendar, openDoor }
  const [date, setDate] = useState(() => addDays(calendar.start, Math.min(3, calendar.count - 1)))
  const [phone, setPhone] = useState(false)

  useEffect(() => {
    const node = view.current!
    const instance = mountCalendar(node, current.current.calendar, {
      preview: true,
      fallbackCover: winterCover,
      onOpen: index => current.current.openDoor(index),
    })
    widget.current = instance
    return () => { instance.destroy(); widget.current = undefined }
  }, [])

  useEffect(() => { widget.current?.update(calendar) }, [calendar])
  useEffect(() => { widget.current?.setDate(dateValid(date) ? date : undefined) }, [date])
  const base = dateValid(date) ? date : today(calendar.timezone)

  return (
    <section className="preview" aria-label="Calendar preview">
      <header className="preview-bar">
        <h1>Calendar preview</h1>
        <div className="preview-actions">
          <div className="segments devices" role="group" aria-label="Preview width">
            <button type="button" aria-label="Desktop preview" aria-pressed={!phone} onClick={() => setPhone(false)}><Monitor size={17} /></button>
            <button type="button" aria-label="Phone preview" aria-pressed={phone} onClick={() => setPhone(true)}><Smartphone size={17} /></button>
          </div>
          <div className="date-nav" role="group" aria-label="Preview date controls">
            <button type="button" aria-label="Previous day" title="Previous day" onClick={() => setDate(addDays(base, -1))}><Minus size={15} /></button>
            <label className="sr-only" htmlFor="preview-date">Preview date</label>
            <input id="preview-date" type="date" value={date} onChange={event => setDate(event.currentTarget.value)} />
            <button type="button" aria-label="Next day" title="Next day" onClick={() => setDate(addDays(base, 1))}><Plus size={15} /></button>
          </div>
          <button type="button" className="button outline compact" onClick={() => setDate(today(calendar.timezone))}>Today</button>
        </div>
      </header>
      <div className={phone ? 'preview-view phone' : 'preview-view'}>
        <div className="preview-calendar" ref={view} />
      </div>
      <footer className="preview-footer">
        <button type="button" className="text-button" onClick={() => widget.current?.resetPreview()}>Clear preview progress</button>
        <a href={import.meta.env.BASE_URL + 'embed-demo.html'} target="_blank" rel="noreferrer"><Globe2 size={15} /> Embed demo</a>
      </footer>
    </section>
  )
}
