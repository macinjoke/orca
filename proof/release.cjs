// Released app: is a running orca-runtime dynamically valid for our team?
const { spawn } = require('node:child_process')
const { sleep, sh } = require('./lib.cjs')
;(async () => {
  const app = process.argv[2]
  const team = /TeamIdentifier=(\S+)/.exec(sh('codesign', ['-dvv', app + '/Contents/Resources/Orca Computer Use.app']).out)[1]
  console.log('helper team', team)
  const rt = app + '/Contents/Resources/runtime/bun-aot/orca-runtime'
  console.log(sh('codesign', ['-dvv', '--entitlements', '-', rt]).out)
  const c = spawn(rt, ['--orca-internal-child', 'computer-sidecar'], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] })
  await sleep(3000)
  console.log('alive', c.exitCode === null, sh(process.argv[3], [String(c.pid)]).out)
  c.kill('SIGKILL')
})()
