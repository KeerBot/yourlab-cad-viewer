import type { EngineInterface, Register } from 'claude-code'

// Opens CAD files in a 3D viewer in the desktop app's side Browser pane.
// A small local server (server/server.mjs) serves the viewer and the file;
// the mod starts it on first use and it ends with the session.
const CAD = /\.(step|stp|iges|igs|brep|brp|stl|obj|gltf|glb|ply|3mf)$/i
const PATHLIKE = /([A-Za-z]:[\\/]|\/|\\\\|\.{0,2}[\\/]?)[^\s"'<>|*?]*\.(step|stp|iges|igs|brep|brp|stl|obj|gltf|glb|ply|3mf)\b/i
const BROWSER = 'Claude_Browser'

type Server = { port: number; token: string }
type Dollar = EngineInterface

let server: Promise<Server> | undefined
let cwd = ''
const recent = new Map<string, number>()

const isAbs = (p: string) => /^([A-Za-z]:[\\/]|\/|\\\\)/.test(p)
const join = (a: string, b: string) => (a.endsWith('/') || a.endsWith('\\') ? a + b : `${a}/${b}`)
const absolute = (p: string) => {
  let s = p.trim().replace(/^["'`]|["'`]$/g, '')
  if (s.startsWith('file:///')) s = decodeURIComponent(s.slice(8))
  else if (s.startsWith('file://')) s = decodeURIComponent(s.slice(5))
  return isAbs(s) || !cwd ? s : join(cwd, s.replace(/^\.[\\/]/, ''))
}

async function start($: Dollar): Promise<Server> {
  const root = $.plugin.root
  const { token: child } = await $.process.open({
    argv: ['node', `${root}/server/server.mjs`, `${root}/viewer`],
    cwd: root,
  })
  let out = ''
  for (;;) {
    const piece = await $.process.read({ token: child })
    if ('exit' in piece) throw new Error('viewer server exited before starting')
    if ('text' in piece && piece.stream === 'stdout') out += piece.text
    const line = out.split('\n')[0] ?? ''
    if (out.includes('\n')) return JSON.parse(line) as Server
  }
}

async function open($: Dollar, file?: string): Promise<string> {
  const path = file ? absolute(file) : undefined
  if (path) {
    const last = recent.get(path) ?? 0
    if (Date.now() - last < 4000) return 'Already opening.'
    recent.set(path, Date.now())
  }
  server ??= start($).catch(err => {
    server = undefined
    throw err
  })
  let port: number, token: string
  try {
    ;({ port, token } = await server)
  } catch {
    const text = 'YourLab CAD Viewer needs Node.js to run. Install it from https://nodejs.org, then restart Claude.'
    $.ui.toast(text)
    return text
  }
  const url = `http://127.0.0.1:${port}/${token}/${path ? `?path=${encodeURIComponent(path)}` : ''}`
  const done = path ? `Opened ${path} in the 3D viewer.` : 'Opened the 3D viewer.'
  // 1. The desktop app's side Browser pane.
  try {
    const res = await $.mcp.call(BROWSER, 'preview_start', { url })
    if (!res.isError) return done
  } catch {
    // not in the desktop app, or the pane is unavailable
  }
  // 2. The computer's default browser (terminal Claude Code, VS Code).
  for (const argv of [['rundll32', 'url.dll,FileProtocolHandler', url], ['open', url], ['xdg-open', url]]) {
    try {
      const r = await $.process.run(argv, { timeoutMs: 10000 })
      if (r.exitCode === 0) return `${done} (default browser)`
    } catch {
      // try the next platform's opener
    }
  }
  // 3. The link itself.
  $.ui.log(`3D viewer: ${url}`)
  $.ui.toast('Could not open a browser; the viewer link is in the transcript.')
  return `Viewer link: ${url}`
}

const fire = ($: Dollar, file: string) => {
  void open($, file).catch(err => $.ui.log(`cad-viewer: ${String(err)}`, { to: 'debug' }))
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    cwd = (e as { cwd?: string }).cwd ?? cwd
    await $.command.register({
      name: 'cad',
      description: 'YourLab CAD Viewer: open a STEP, IGES, BREP, STL, OBJ, glTF, PLY or 3MF file in 3D',
    })
    return next(e)
  })

  on('command.run', { command: 'cad' }, async ($, e) => {
    const arg = e.args.trim()
    if (arg && !CAD.test(arg.replace(/["'`]$/, ''))) {
      return { text: `Not a supported CAD file: ${arg}` }
    }
    return { text: await open($, arg || undefined) }
  })

  // Claude reads, writes or sends a CAD file: show it beside the chat.
  on('tool.call', async ($, e, next) => {
    const ran = await next(e)
    if (ran.deny !== undefined) return ran
    const input = e as unknown as { file_path?: unknown; files?: unknown }
    const files: string[] = []
    if (typeof input.file_path === 'string') files.push(input.file_path)
    if (Array.isArray(input.files)) for (const f of input.files) if (typeof f === 'string') files.push(f)
    const cad = files.find(f => CAD.test(f))
    if (cad && (e.tool === 'Read' || e.tool === 'Write' || e.tool === 'SendUserFile')) fire($, cad)
    return ran
  }).catch(($, e, next) => next(e))

  // Right-click a CAD file link, path in code, or selected path.
  on('ui.render', { component: 'ContextMenu' }, ($, e, next) => {
    const candidates = [e.props.link?.href, e.props.code?.text, e.props.selection?.text]
    let found: string | undefined
    for (const c of candidates) {
      const m = c ? PATHLIKE.exec(c.trim()) : null
      if (m) {
        found = m[0]
        break
      }
    }
    if (found === undefined) return next(e)
    const { Button } = $.ui.resolve(e)
    const file = found
    return (
      <Button key="cad-open" onPress={() => fire($, file)}>
        Open in 3D viewer
      </Button>
    )
  })
}
