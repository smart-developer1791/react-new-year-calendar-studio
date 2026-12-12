import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { build, defineConfig, type Plugin, type ResolvedConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { bootCall, libraryName, scriptFile } from './src/calendar/integration.ts'

function standaloneCalendar(): Plugin {
  let config: ResolvedConfig
  let pending: Promise<string> | undefined

  async function compile() {
    const [license, fontLicense, photo] = await Promise.all([
      readFile(resolve(config.root, 'LICENSE'), 'utf8'),
      readFile(resolve(config.root, 'public/fonts/Instrument-Serif-LICENSE'), 'utf8'),
      readFile(resolve(config.root, 'src/calendar/winter-lodge.webp')),
    ])
    const result = await build({
      root: config.root,
      configFile: false,
      mode: config.mode,
      publicDir: false,
      logLevel: 'error',
      build: {
        write: false,
        emptyOutDir: false,
        copyPublicDir: false,
        reportCompressedSize: false,
        lib: {
          entry: resolve(config.root, 'src/calendar/entry.ts'),
          name: libraryName,
          formats: ['iife'],
          fileName: 'new-year-calendar',
        },
      },
    })
    const bundle = Array.isArray(result) ? result[0] : result
    const script = 'output' in bundle ? bundle.output.find(item => item.type === 'chunk') : undefined
    if (!script) throw new Error('The calendar script could not be built.')
    const defaults = JSON.stringify({ cover: 'data:image/webp;base64,' + photo.toString('base64') })
    return '/*!\n' + [license, fontLicense].map(notice => notice.trim()).join('\n\n') + '\n*/\n' + script.code + bootCall + defaults + ');\n'
  }

  return {
    name: 'standalone-new-year-calendar',
    configResolved(resolved) { config = resolved },
    configureServer(server) {
      server.watcher.on('all', (_event, file) => {
        if (file.includes('/src/calendar/')) pending = undefined
      })
      server.middlewares.use(async (request, response, next) => {
        if (request.url?.split('?')[0] !== config.base + scriptFile) { next(); return }
        try {
          pending ??= compile()
          response.setHeader('Content-Type', 'text/javascript; charset=utf-8')
          response.setHeader('Cache-Control', 'no-cache')
          response.end(await pending)
        } catch (error) {
          pending = undefined
          next(error)
        }
      })
    },
    async generateBundle() {
      this.emitFile({ type: 'asset', fileName: scriptFile, source: await compile() })
    },
  }
}

export default defineConfig({ plugins: [react(), standaloneCalendar()], build: { license: true } })
