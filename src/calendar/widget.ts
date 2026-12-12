import displayFace from './instrument-serif.woff2?inline'
import { dateLabel, dateValid, today } from './date'
import { glyph } from './icons'
import { normalize, schedule, type Calendar } from './model'
import { styles } from './styles'

export type CalendarWidget = {
  update(input: unknown): void
  setDate(date?: string): void
  resetPreview(): void
  destroy(): void
}

type Options = {
  preview?: boolean
  instance?: string
  nonce?: string
  fallbackCover?: string
  onOpen?: (index: number) => void
}
type DoorButton = { button: HTMLButtonElement; number: HTMLElement; mark: HTMLElement; date: HTMLElement; indicator: HTMLElement }
const keyFor = (instance: string) => 'new-year-calendar/v1/' + (instance.slice(0, 100) || 'calendar')

let displayLoaded = false
function loadDisplayFace() {
  if (displayLoaded || !('FontFace' in window)) return
  displayLoaded = true
  const face = new FontFace('Winter Calendar Display', `url("${displayFace}")`, { weight: '400' })
  document.fonts.add(face)
  face.load().catch(() => document.fonts.delete(face))
}

function readProgress(key: string) {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    return new Set(Array.isArray(saved) ? saved.slice(0, 24).filter((value): value is string => typeof value === 'string') : [])
  } catch { return new Set<string>() }
}

export function mountCalendar(container: HTMLElement, input?: unknown, options: Options = {}): CalendarWidget {
  const { preview = false, nonce, instance = 'calendar', fallbackCover = '', onOpen } = options
  const storage = keyFor(instance)
  const opened = preview ? new Set<string>() : readProgress(storage)
  let config: Calendar = normalize(input)
  let dates = schedule(config)
  let testDate: string | undefined
  let lastDate = ''
  let activeDoor: number | undefined
  let destroyed = false
  let coverSource = ''
  const buttons: DoorButton[] = []
  const events = new AbortController()

  const host = document.createElement('div')
  host.dataset.newYearCalendar = ''
  const shadow = host.attachShadow({ mode: 'open' })
  const sheet = document.createElement('style')
  if (nonce) sheet.nonce = nonce
  sheet.textContent = styles
  const main = document.createElement('section')
  main.className = 'calendar'
  main.setAttribute('aria-labelledby', 'calendar-heading')
  main.innerHTML = `
    <img class="cover" alt="" decoding="async" fetchpriority="high">
    <header class="intro">
      <p class="period">${glyph('star')}<span></span></p>
      <h2 class="heading" id="calendar-heading"></h2>
      <p class="lead"></p>
    </header>
    <div class="doors" role="group" aria-label="Calendar doors"></div>
    <footer class="footer">
      <span class="opened"></span>
      <progress aria-label="Doors opened"></progress>
      <span class="next"></span>
    </footer>
    <p class="status" role="status"></p>
    <dialog class="reveal" aria-labelledby="reveal-title">
      <div class="reveal-body">
        <button type="button" class="reveal-close" aria-label="Close door">${glyph('close')}</button>
        <div class="reveal-icon"></div>
        <p class="reveal-date"></p>
        <h3 class="reveal-title" id="reveal-title"></h3>
        <p class="reveal-message"></p>
        <a class="reveal-link" target="_blank" rel="noopener noreferrer"></a>
      </div>
    </dialog>`
  shadow.append(sheet, main)
  container.append(host)
  loadDisplayFace()
  const find = <T extends HTMLElement = HTMLElement>(selector: string) => main.querySelector<T>(selector)!
  const photo = find<HTMLImageElement>('.cover')
  const heading = find('.heading')
  const period = find('.period span')
  const lead = find('.lead')
  const grid = find('.doors')
  const next = find('.next')
  const progress = find<HTMLProgressElement>('progress')
  const count = find('.opened')
  const status = find('.status')
  const dialog = find<HTMLDialogElement>('.reveal')
  const revealIcon = find('.reveal-icon')
  const revealDate = find('.reveal-date')
  const revealTitle = find('.reveal-title')
  const revealMessage = find('.reveal-message')
  const revealLink = find<HTMLAnchorElement>('.reveal-link')
  const signal = events.signal
  const now = () => testDate ?? today(config.timezone)
  const numberOf = (index: number) => String(index + 1).padStart(2, '0')

  grid.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('.door') : null
    if (button) show(Number(button.dataset.index))
  }, { signal })
  find('.reveal-close').addEventListener('click', () => dialog.close(), { signal })
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() }, { signal })
  dialog.addEventListener('close', () => {
    const button = activeDoor === undefined ? undefined : buttons[activeDoor]?.button
    activeDoor = undefined
    button?.focus({ preventScroll: true })
  }, { signal })

  function persist() {
    if (preview) return
    try {
      localStorage.setItem(storage, JSON.stringify(dates.filter(({ key }) => opened.has(key)).map(({ key }) => key)))
    } catch { /* The current session can still remember opened doors. */ }
  }

  function show(index: number) {
    const day = dates[index]
    if (!day) return
    const current = now()
    draw(current)
    if (day.date > current) {
      status.textContent = `Door ${index + 1} opens ${dateLabel(day.date, true)}.`
      return
    }
    const door = config.doors[index]
    opened.add(day.key)
    persist()
    activeDoor = index
    revealIcon.innerHTML = glyph(door.symbol)
    revealDate.textContent = `Door ${numberOf(index)} · ${dateLabel(day.date, true)}`
    revealTitle.textContent = door.title.trim() || `Door ${index + 1}`
    revealMessage.textContent = door.message
    revealMessage.hidden = !door.message.trim()
    revealLink.hidden = !door.url
    if (door.url) {
      revealLink.href = door.url
      revealLink.textContent = door.linkText.trim() || 'Open link'
    } else revealLink.removeAttribute('href')
    draw(current)
    if (!dialog.open) dialog.showModal()
    onOpen?.(index)
    host.dispatchEvent(new CustomEvent('new-year-calendar:open', {
      bubbles: true, detail: { number: index + 1, date: day.date },
    }))
  }

  function resizeDoors() {
    while (buttons.length > dates.length) buttons.pop()?.button.remove()
    while (buttons.length < dates.length) {
      const index = buttons.length
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'door'
      button.dataset.index = String(index)
      button.innerHTML = '<span class="indicator"></span><span class="mark"></span><span class="number"></span><span class="stamp"></span>'
      const get = (className: string) => button.querySelector<HTMLElement>('.' + className)!
      buttons.push({ button, number: get('number'), mark: get('mark'), date: get('stamp'), indicator: get('indicator') })
      get('number').textContent = numberOf(index)
      grid.append(button)
    }
  }

  function draw(date: string) {
    lastDate = date
    const future = dates.filter(day => day.date > date).sort((a, b) => a.date.localeCompare(b.date))
    let openedCount = 0
    for (const [index, day] of dates.entries()) {
      const { button, mark, date: label, indicator } = buttons[index]
      const locked = day.date > date
      const wasOpened = !locked && opened.has(day.key)
      const state = locked ? 'locked' : wasOpened ? 'opened' : day.date === date ? 'current' : 'ready'
      if (wasOpened) openedCount++
      if (button.dataset.state !== state) {
        button.dataset.state = state
        indicator.innerHTML = locked ? glyph('lock') : wasOpened ? glyph('check') : ''
      }
      const picture = config.doors[index].symbol
      if (mark.dataset.symbol !== picture) {
        mark.dataset.symbol = picture
        mark.innerHTML = glyph(picture)
      }
      label.textContent = dateLabel(day.date)
      button.setAttribute('aria-disabled', String(locked))
      button.setAttribute('aria-label', locked ?
        `Door ${index + 1}, opens ${dateLabel(day.date, true)}` :
        `${wasOpened ? 'Reopen' : 'Open'} door ${index + 1}, ${dateLabel(day.date, true)}`)
    }
    count.textContent = `${openedCount} of ${dates.length} opened`
    progress.max = dates.length
    progress.value = openedCount
    next.textContent = future.length ? `Next door ${dateLabel(future[0].date)}` : 'All doors available'
  }

  function render() {
    dates = schedule(config)
    const sorted = dates.map(day => day.date).sort()
    main.dataset.theme = config.palette
    const nextCover = config.cover === 'none' ? '' : config.cover || fallbackCover
    if (coverSource !== nextCover) {
      coverSource = nextCover
      if (nextCover) photo.src = nextCover
      else photo.removeAttribute('src')
    }
    photo.hidden = !nextCover
    heading.textContent = config.title
    lead.textContent = config.description
    lead.hidden = !config.description.trim()
    period.textContent = sorted[0] === sorted[sorted.length - 1] ? dateLabel(sorted[0], true) :
      dateLabel(sorted[0]) + ' – ' + dateLabel(sorted[sorted.length - 1])
    resizeDoors()
    draw(now())
  }

  function tick() {
    if (document.hidden) return
    const date = now()
    if (date !== lastDate) draw(date)
  }

  render()
  let timer: number | undefined
  if (!preview) {
    timer = window.setInterval(tick, 10_000)
    document.addEventListener('visibilitychange', tick, { signal })
    window.addEventListener('pageshow', tick, { signal })
  }

  return {
    update(input) {
      if (destroyed) return
      config = normalize(input)
      if (dialog.open) dialog.close()
      render()
    },
    setDate(date) {
      if (!preview || destroyed) return
      testDate = date && dateValid(date) ? date : undefined
      if (dialog.open) dialog.close()
      draw(now())
    },
    resetPreview() {
      if (!preview || destroyed) return
      opened.clear()
      if (dialog.open) dialog.close()
      draw(now())
    },
    destroy() {
      if (destroyed) return
      destroyed = true
      events.abort()
      if (timer !== undefined) window.clearInterval(timer)
      if (dialog.open) dialog.close()
      host.remove()
    },
  }
}
