// Real ComputerSidecarProcess, in Electron main. MODE=pairs | skew
const { sleep, command, responsible, helperOf, footprintMb, rssMb } = require('./lib.cjs')
const { ComputerSidecarProcess } = require('./sidecar.cjs')
const { writeFileSync } = require('node:fs')
const entry = process.env.PROOF_ENTRY
const runtime = process.env.PROOF_RUNTIME
async function once(kind) {
  if (kind === 'bun') process.env.ORCA_DESKTOP_BUN_AOT_RUNTIME = runtime
  else delete process.env.ORCA_DESKTOP_BUN_AOT_RUNTIME
  const s = new ComputerSidecarProcess(entry)
  const t = performance.now()
  const caps = await s.call('capabilities', {})
  const firstMs = performance.now() - t
  const t2 = performance.now()
  for (let i = 0; i < 50; i++) await s.call('listApps', {})
  const listMs = (performance.now() - t2) / 50
  await sleep(2000)
  const pid = s.child.pid
  const r = { kind, protocol: caps.protocolVersion, firstMs, listMs, footprint: footprintMb(pid), rss: rssMb(pid), command: command(pid), responsibleIsHost: responsible(pid) === responsible(process.pid), helper: helperOf(pid) }
  s.shutdown()
  await sleep(800)
  return r
}
async function run() {
  if (process.env.MODE === 'skew') {
    const r = await once('bun')
    return [r]
  }
  const out = []
  await once('bun'); await once('electron')
  for (let i = 0; i < 8; i++) for (const k of i % 2 ? ['bun', 'electron'] : ['electron', 'bun']) out.push(await once(k))
  return out
}
const finish = (v, code) => { writeFileSync(process.env.PROOF_OUT, JSON.stringify(v, null, 1)); process.exit(code) }
const go = () => run().then((v) => finish(v, 0), (e) => finish({ error: String(e && e.stack), code: e && e.code }, 1))
if (process.env.ELECTRON_RUN_AS_NODE) go()
else require('electron').app.whenReady().then(go)
