// Local server for the CAD viewer mod. Binds to 127.0.0.1 on a free port and
// prints {"port","token"} as its first line. Every URL starts with the random
// token, so other local pages cannot read files through it, and /file only
// serves files with a CAD extension.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const viewerDir = path.resolve(process.argv[2])
const token = crypto.randomBytes(16).toString('hex')
export const CAD = /\.(step|stp|iges|igs|brep|brp|stl|obj|gltf|glb|ply|3mf)$/i
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.wasm': 'application/wasm', '.txt': 'text/plain' }

function send(res, code, body, type = 'text/plain') {
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' })
  res.end(body)
}

function stream(res, file, type) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'Not found: ' + file)
    res.writeHead(200, { 'content-type': type, 'content-length': st.size, 'cache-control': 'no-store' })
    fs.createReadStream(file).pipe(res)
  })
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1')
  const parts = url.pathname.split('/')
  if (parts[1] !== token) return send(res, 403, 'Forbidden')
  const rest = decodeURIComponent(parts.slice(2).join('/'))
  if (rest === 'file') {
    const file = url.searchParams.get('path') || ''
    if (!CAD.test(file)) return send(res, 400, 'Not a CAD file')
    return stream(res, path.resolve(file), 'application/octet-stream')
  }
  const rel = rest === '' ? 'index.html' : rest
  const file = path.resolve(viewerDir, rel)
  if (!file.startsWith(viewerDir + path.sep)) return send(res, 403, 'Forbidden')
  stream(res, file, TYPES[path.extname(file)] || 'application/octet-stream')
})

server.listen(0, '127.0.0.1', () => {
  process.stdout.write(JSON.stringify({ port: server.address().port, token }) + '\n')
})
// Ends with the session: the mod holds stdin open and closes it on unload.
process.stdin.on('end', () => process.exit(0))
process.stdin.resume()
