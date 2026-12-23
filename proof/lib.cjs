const { execFileSync, spawnSync } = require('node:child_process')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const sh = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8' }); return { code: r.status, out: (r.stdout + r.stderr).trim() } }
const command = (pid) => sh('ps', ['-p', String(pid), '-o', 'command=']).out
const responsible = (pid) => Number(sh('/usr/bin/python3', ['-c', `import ctypes;print(ctypes.CDLL(None).responsibility_get_pid_responsible_for_pid(${pid}))`]).out)
const helperOf = (pid) => { const l = sh('pgrep', ['-P', String(pid), '-f', 'orca-computer-use-macos']).out; return Number(l.split('\n')[0]) || null }
function footprintMb(pid) {
  const m = /phys_footprint:\s+([\d.]+)\s+(KB|MB|B)/.exec(sh('footprint', ['-p', String(pid)]).out)
  return m ? Number(m[1]) / (m[2] === 'KB' ? 1024 : 1) : null
}
const rssMb = (pid) => Number(sh('ps', ['-p', String(pid), '-o', 'rss=']).out) / 1024
module.exports = { sleep, sh, command, responsible, helperOf, footprintMb, rssMb }
