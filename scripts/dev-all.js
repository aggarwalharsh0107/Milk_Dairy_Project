import { spawn } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url))
const projectDirectory = path.resolve(scriptDirectory, '..')
const serverDirectory = path.join(projectDirectory, 'server')
const children = []
let stopping = false

function start(command, args, cwd) {
  const child = spawn(command, args, { cwd, stdio: 'inherit' })
  children.push(child)
  child.once('error', (error) => {
    console.error(`Could not start ${command}:`, error.message)
    shutdown(1)
  })
  child.once('exit', (code) => {
    if (!stopping) shutdown(code || 0)
  })
  return child
}

function shutdown(code = 0) {
  if (stopping) return
  stopping = true
  for (const child of children) {
    if (!child.killed) child.kill()
  }
  process.exitCode = code
}

async function waitForBackend() {
  const deadline = Date.now() + 15000
  while (Date.now() < deadline && !stopping) {
    try {
      const response = await fetch('http://localhost:3000/api/health')
      if (response.ok) return
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 300))
  }
  throw new Error('The backend did not become ready on port 3000.')
}

start(process.execPath, ['index.js'], serverDirectory)
try {
  await waitForBackend()
  if (!stopping) {
    start(process.execPath, [path.join(projectDirectory, 'node_modules', 'vite', 'bin', 'vite.js')], projectDirectory)
  }
} catch (error) {
  console.error(error.message)
  shutdown(1)
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))
