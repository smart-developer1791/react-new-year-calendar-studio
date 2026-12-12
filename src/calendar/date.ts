const dayMs = 86_400_000
const formats = new Map<string, Intl.DateTimeFormat>()
const localFormat = new Intl.DateTimeFormat('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' })
const shortFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
const fullFormat = new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })

export function dateValid(date: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false
  const time = Date.parse(date + 'T00:00:00Z')
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === date
}

function formatIn(zone: string) {
  if (zone === 'local') return localFormat
  let format = formats.get(zone)
  if (!format) {
    format = new Intl.DateTimeFormat('en-US', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' })
    formats.set(zone, format)
    if (formats.size > 30) formats.delete(formats.keys().next().value!)
  }
  return format
}

export function zoneValid(zone: string) {
  if (!zone || zone.length > 100) return false
  try { formatIn(zone); return true } catch { return false }
}

export function today(zone: string, now = new Date()) {
  const format = formatIn(zone)
  const parts = format.formatToParts(now)
  const get = (kind: Intl.DateTimeFormatPartTypes, size: number) =>
    (parts.find(part => part.type === kind)?.value ?? '').padStart(size, '0')
  return get('year', 4) + '-' + get('month', 2) + '-' + get('day', 2)
}

export function addDays(date: string, offset: number) {
  const time = Date.parse(date + 'T00:00:00Z')
  const min = Date.parse('0000-01-01T00:00:00Z')
  const max = Date.parse('9999-12-31T00:00:00Z')
  return new Date(Math.min(max, Math.max(min, time + Math.round(offset) * dayMs))).toISOString().slice(0, 10)
}

export const dateLabel = (value: string, full = false) =>
  (full ? fullFormat : shortFormat).format(new Date(value + 'T00:00:00Z'))

export function seasonStart(now = new Date()) {
  const year = now.getFullYear() - Number(now.getMonth() === 0 && now.getDate() === 1)
  return `${year}-12-21`
}
