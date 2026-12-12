// Wizard panel: sends keys to the participant view and shows its state (docs/03 §Trial state machine).
import { listen, send } from './bus.ts'
const KEYS = new Set([' ', '1', '2', '3', '4', '5', 'y', 'n', 'r', 'e'])
const w = document.querySelector<HTMLElement>('#w')!
const logEl = document.querySelector<HTMLElement>('#log')!
let lastStatus = 0
const lines: string[] = []

addEventListener('keydown', e => {
  const k = e.key.toLowerCase()
  if (!KEYS.has(k) || e.repeat) return
  e.preventDefault()
  send({ type: 'key', k })
})

listen(d => {
  if (d.type === 'log') {
    const e = d.e
    lines.unshift(`${(e.t / 1000).toFixed(2).padStart(9)}  b${e.block} t${e.trial}  ${e.event.padEnd(20)} ${JSON.stringify(e.data).slice(0, 90)}`)
    logEl.textContent = lines.slice(0, 14).join('\n')
    return
  }
  lastStatus = performance.now()
  const names: string[] = d.names
  const cued = names.indexOf(d.target)
  w.innerHTML = `
    <table><tr><td>PID</td><td><b>${d.pid || '-'}</b> (${d.seq || '-'})</td><td>Screen</td><td>${d.screen}</td></tr>
    <tr><td>Block</td><td>${d.block} · <b>${d.condition || '-'}</b> · ${d.objectSet || '-'}</td><td>Trial</td><td>${d.trial || '-'}</td></tr></table>
    <div class="state">${d.state}</div>
    ${d.state === 'IDLE' && !d.wizardPressed ? '<div class="warn">Target not confirmed: press 1–5 when the participant points</div>' : ''}
    <div>${names.map((n, i) => `<span class="obj ${i === cued ? 't' : ''}">${i + 1} ${n}</span>`).join('')}</div>
    <p>Perception guess: <b>${d.perceptionGuess ?? '—'}</b> (${d.perceptionConf}) ·
      ${d.perceptionGuess === d.target && d.perceptionConf >= 0.6 ? '<b style="color:#2a7d3a">perception OK</b>' : '<b style="color:#b5651d">WoZ fallback: check target</b>'}</p>`
})

setInterval(() => {
  if (performance.now() - lastStatus > 1500) w.innerHTML = '<div class="off">Participant window not connected. Same laptop: open it in this same Chrome profile. Other device: same Wi-Fi, via <code>npm run dev</code>.</div>'
}, 500)

document.querySelector('#backup')!.addEventListener('click', () => {
  for (const k of Object.keys(localStorage).filter(k => k.startsWith('aid466-'))) {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([localStorage[k]], { type: 'application/json' }))
    a.download = `${k.slice(7)}_backup.json`
    a.click()
  }
})
