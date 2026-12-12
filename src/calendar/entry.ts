import { mountCalendar } from './widget'

const slot = Symbol.for('new-year-calendar/instance')
type CalendarTarget = HTMLElement & { [slot]?: ReturnType<typeof mountCalendar> }

export function start(config?: unknown) {
  const script = document.currentScript instanceof HTMLScriptElement ? document.currentScript : undefined
  if (!script) return
  const attach = () => {
    const selector = script.dataset.target
    let container: HTMLElement | null = null
    if (selector) {
      try { container = document.querySelector<HTMLElement>(selector) } catch { return }
      if (!(container instanceof HTMLElement)) return
    } else {
      container = document.createElement('div')
      if (document.body.contains(script)) script.before(container)
      else document.body.append(container)
    }
    const target = container as CalendarTarget
    target[slot]?.destroy()
    const instance = script.dataset.calendarId || container.id || script.getAttribute('src') || 'calendar'
    target[slot] = mountCalendar(target, config, { instance, nonce: script.nonce })
  }
  if (document.body) attach()
  else window.addEventListener('DOMContentLoaded', attach, { once: true })
}

export { mountCalendar }
