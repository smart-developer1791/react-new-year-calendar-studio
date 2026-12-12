import { addDays, dateValid, seasonStart, zoneValid } from './date'

export const maxDoors = 24
export const maxCoverLength = 340_000
export const palettes = [
  { id: 'evergreen', name: 'Evergreen', colors: ['#162f2b', '#a8b99a', '#f1c982'] },
  { id: 'midnight', name: 'Blue Hour', colors: ['#142335', '#6b9db9', '#d2e8ff'] },
  { id: 'ember', name: 'Candlelight', colors: ['#412229', '#a15958', '#fed9a0'] },
] as const
export const symbols = ['star', 'snowflake', 'spruce', 'candle', 'gift', 'moon'] as const
export type SymbolName = typeof symbols[number]
export type Door = { title: string; message: string; date: string; symbol: SymbolName; linkText: string; url: string }
export type Calendar = {
  version: 1
  title: string
  description: string
  start: string
  timezone: string
  palette: typeof palettes[number]['id']
  count: number
  cover: string
  doors: Door[]
}

const prompts = [
  ['First light', 'Light a candle at dusk. Let it mark the start of twelve quieter evenings.'],
  ['The cocoa ritual', 'Warm a favourite mug and add a pinch of cinnamon. Share one with somebody nearby.'],
  ['A winter soundtrack', 'Put on a song that reminds you of a December you loved. Send it to the person you remember.'],
  ['Paper stars', 'Fold a little star from spare paper and leave it by a window. Even one is enough.'],
  ['A letter to the year', 'Write down one thing the year gave you and one thing you are happy to leave behind.'],
  ['Something sweet', 'Save the last piece for someone else. Leave a small note beside it.'],
  ['An evening walk', 'Take the long way home and see which windows are still lit.'],
  ['The quiet table', 'Put your phone away for one meal. Ask someone about the best part of their week.'],
  ['A small toast', 'Raise a glass to something you tried for the first time this year.'],
  ['A new page', 'Write one thing to make time for next year. Keep it somewhere you will find it in January.'],
  ['The last light', 'As the year ends, send one small thank-you that you have been meaning to send.'],
  ['To the year ahead', 'Happy New Year! May your first morning bring warm light, good company, and something worth looking forward to.'],
]

function emptyDoor(index: number): Door {
  return {
    title: '', message: '', date: '', symbol: symbols[index % symbols.length],
    linkText: '', url: '',
  }
}

export function createCalendar(): Calendar {
  return {
    version: 1,
    title: 'Twelve Nights of Winter',
    description: 'Open a door each day on the way to New Year’s Day.',
    start: seasonStart(),
    timezone: 'local',
    palette: 'evergreen',
    count: 12,
    cover: '',
    doors: Array.from({ length: maxDoors }, (_, i) => {
      const door = emptyDoor(i)
      const content = prompts[i]
      return content ? { ...door, title: content[0], message: content[1], symbol: i === 11 ? 'star' : door.symbol } : door
    }),
  }
}

export function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

const text = (value: unknown, fallback: string, max: number) => typeof value === 'string' ? value.slice(0, max) : fallback

export function safeLink(input: string) {
  const value = input.trim()
  if (!value || /[\s\u0000-\u001f\\]/.test(value)) return ''
  try {
    const url = new URL(value, 'https://calendar.example')
    return ['https:', 'http:'].includes(url.protocol) ? value : ''
  } catch { return '' }
}

export const coverIsImage = (value: string) => value.length <= maxCoverLength &&
  /^data:image\/(?:webp|jpeg|png);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)

export function normalize(value: unknown): Calendar {
  const raw = object(value)
  const base = createCalendar()
  const start = typeof raw.start === 'string' && dateValid(raw.start) ? raw.start : base.start
  const source = Array.isArray(raw.doors) ? raw.doors : base.doors
  const count = typeof raw.count === 'number' && Number.isFinite(raw.count) ?
    Math.max(1, Math.min(maxDoors, Math.round(raw.count))) : base.count
  return {
    version: 1,
    title: text(raw.title, base.title, 80).trim() || 'New Year Calendar',
    description: text(raw.description, base.description, 170),
    start,
    timezone: typeof raw.timezone === 'string' && zoneValid(raw.timezone) ? raw.timezone : base.timezone,
    palette: palettes.find(theme => theme.id === raw.palette)?.id ?? base.palette,
    count,
    cover: typeof raw.cover === 'string' && (raw.cover === 'none' || coverIsImage(raw.cover)) ? raw.cover : '',
    doors: Array.from({ length: maxDoors }, (_, i) => {
      const door = object(source[i])
      return {
        title: text(door.title, '', 90),
        message: text(door.message, '', 520),
        date: typeof door.date === 'string' && dateValid(door.date) ? door.date : '',
        symbol: symbols.find(symbol => symbol === door.symbol) ?? symbols[i % symbols.length],
        linkText: text(door.linkText, '', 44),
        url: safeLink(text(door.url, '', 600)),
      }
    }),
  }
}

export const unlockDate = (calendar: Calendar, index: number) => calendar.doors[index]?.date || addDays(calendar.start, index)

export type WindowDate = { index: number; date: string; key: string }
export function schedule(calendar: Calendar): WindowDate[] {
  return Array.from({ length: calendar.count }, (_, index) => {
    const date = unlockDate(calendar, index)
    return { index, date, key: index + '/' + date }
  })
}
