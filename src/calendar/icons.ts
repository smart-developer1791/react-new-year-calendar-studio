import type { SymbolName } from './model'

const paths: Record<SymbolName, string> = {
  star: 'M12 2c1.3 5.6 3.4 7.7 9 10-5.6 1.6-7.7 3.7-9 10-1.6-6.3-3.7-8.4-9-10 5.3-2.3 7.4-4.4 9-10Z',
  snowflake: 'M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M8.8 4.6 12 7l3.2-2.4m-6.4 14.8 3.2-2.4 3.2 2.4M4.6 10.9 8.3 10V6.3m11.1 6.8-3.7.9v3.7m-11.1-4.6 3.7.9v3.7m11.1-6.8-3.7-.9V6.3',
  spruce: 'm12 2 5 7h-3l5.5 6h-4l5 5h-17l5-5h-4L10 9H7l5-7Zm0 18v2',
  candle: 'M8 13h8v8H8zM6 22h12M12 11c-2.6-.4-3.8-2.4-2.4-4.4L12 3.1l2.4 3.5C15.8 8.6 14.6 10.6 12 11Z',
  gift: 'M4 10h16v10H4zM3 7h18v4H3zM12 7v13m0-13C5.8 7 6.5 2 9.1 2.8c1.5.5 2.1 2.2 2.9 4.2Zm0 0c6.2 0 5.5-5 2.9-4.2-1.5.5-2.1 2.2-2.9 4.2Z',
  moon: 'M19.8 15.1A8.3 8.3 0 0 1 9 4.1a8.6 8.6 0 1 0 10.8 11Zm-3.4-10v4m-2-2h4',
}

export function glyph(name: SymbolName | 'lock' | 'check' | 'close') {
  const d = name === 'lock' ? 'M6 10h12v10H6zm2.4 0V7.2a3.6 3.6 0 1 1 7.2 0V10' :
    name === 'check' ? 'm5 12 5 5L20 7' : name === 'close' ? 'm6 6 12 12M18 6 6 18' : paths[name]
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`
}
