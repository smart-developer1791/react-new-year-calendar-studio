import { createCalendar, normalize, object, type Calendar } from '../calendar/model'

const draftKey = 'new-year-calendar-studio/project-v1'
export const projectLimit = 540_000

export function serialize(project: Calendar) {
  return JSON.stringify({ format: 'new-year-calendar-studio', version: 1, calendar: normalize(project) }, null, 2)
}

export function parseProject(source: string) {
  if (source.length > projectLimit) throw new Error('Use a project file up to 540 KB.')
  const parsed = object(JSON.parse(source))
  if (parsed.format !== 'new-year-calendar-studio' || parsed.version !== 1 || typeof parsed.calendar !== 'object' ||
      !parsed.calendar || Array.isArray(parsed.calendar)) {
    throw new Error('Choose a New Year Calendar Studio project.')
  }
  return normalize(parsed.calendar)
}

export function loadDraft() {
  try {
    const source = localStorage.getItem(draftKey)
    if (source) return parseProject(source)
  } catch { /* The starting calendar is available when storage is disabled. */ }
  return createCalendar()
}

export const saveDraft = (project: Calendar) => localStorage.setItem(draftKey, serialize(project))
