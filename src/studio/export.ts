import { bootCall, scriptFile } from '../calendar/integration'
import { coverIsImage, normalize, object, safeLink, type Calendar } from '../calendar/model'

export const defaultPath = '/assets/' + scriptFile

export function download(data: string, type: string, filename: string) {
  const blob = new Blob([data], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export function embedTag(path: string, target: string) {
  if (!safeLink(path) || /[<>"']/.test(path) || path.trim().startsWith('#')) {
    throw new Error('Enter a script path or HTTP(S) URL.')
  }
  if (!/^[a-zA-Z][\w-]{0,69}$/.test(target)) throw new Error('Choose an element ID using letters, numbers, dashes, or underscores.')
  const source = path.trim().replace(/&/g, '&amp;')
  return `<div id="${target}"></div>\n<script defer src="${source}" data-target="#${target}"></script>`
}

export async function makeScript(config: Calendar) {
  const response = await fetch(import.meta.env.BASE_URL + scriptFile)
  if (!response.ok) throw new Error('The calendar script could not be loaded.')
  const runtime = (await response.text()).trimEnd()
  const marker = runtime.lastIndexOf(bootCall)
  if (marker === -1 || !runtime.endsWith(');')) throw new Error('The calendar build is incomplete.')
  const defaults = object(JSON.parse(runtime.slice(marker + bootCall.length, -2)))
  const settings = normalize(config)
  if (!settings.cover && typeof defaults.cover === 'string' && coverIsImage(defaults.cover)) settings.cover = defaults.cover
  const json = JSON.stringify(settings).replace(/</g, '\\u003c')
  return runtime.slice(0, marker) + bootCall + json + ');\n'
}
