// Participant view ↔ wizard panel messages (docs/03 §Architecture).
// Two routes, both always on: BroadcastChannel (windows of the same browser) and, under `npm run dev`,
// the Vite dev-server websocket (vite.config.ts relay), so the wizard can use another laptop or a phone
// on the same network. A message can arrive by both routes; the per-sender counter drops the second copy.
type Msg = { type: string; [k: string]: any }

const me = Math.random().toString(36).slice(2)
let n = 0
const last = new Map<string, number>()
const bc = new BroadcastChannel('aid466')

export function send(m: Msg) {
  const msg = { ...m, from: me, n: ++n }
  bc.postMessage(msg)
  import.meta.hot?.send('aid466', msg)
}

export function listen(fn: (m: Msg) => void) {
  const got = (m: Msg) => {
    if (m.from === me || (m.from && (last.get(m.from) ?? 0) >= m.n)) return
    if (m.from) last.set(m.from, m.n)
    fn(m)
  }
  bc.onmessage = e => got(e.data)
  import.meta.hot?.on('aid466', got)
}
