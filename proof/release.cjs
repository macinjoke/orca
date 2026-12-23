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
  for (const id of ['orca-runtime', 'wrong-identifier']) {
    const req = `=anchor apple generic and identifier "${id}" and certificate leaf[subject.OU] = "${team}"`
    console.log('DYNAMIC', id, JSON.stringify(sh('codesign', ['--verify', '--verbose=4', '-R' + req, '+' + c.pid])))
  }
  c.kill('SIGKILL')
})()
