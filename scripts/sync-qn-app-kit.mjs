#!/usr/bin/env node
// Copy the Quicknode sample app kit (sample-dapps/_qn-app-kit) into sample apps.
//
// Each sample app must stay runnable on its own after `git clone` + `cd` into its folder,
// so apps get a vendored copy of the kit rather than a package import. This script keeps
// those copies identical to the source.
//
//   node scripts/sync-qn-app-kit.mjs sample-dapps/<app>   # add or update one app
//   node scripts/sync-qn-app-kit.mjs --all                # update every app that has the kit
//   node scripts/sync-qn-app-kit.mjs --all --check        # CI: exit 1 if any copy drifted
//
// The copy goes to <app>/src/qn-kit when the app has a src/ folder, else <app>/qn-kit. A plain-HTML
// app (no react dependency, a public/ folder) gets the CSS and favicon in <app>/public/qn-kit.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const kitDir = path.join(root, 'sample-dapps', '_qn-app-kit')
// What ships into an app. Docs, the gallery and this repo's tooling stay in the source.
const FILES = [
  'index.css',
  'qn-app-kit.css',
  'qn-app-shell.css',
  'tailwind/preset.cjs',
  'tailwind/theme.css',
  'react/index.ts',
  'react/QnAppShell.tsx',
  'react/QnTheme.tsx',
  'react/QnThemeScript.tsx',
  'react/theme.ts',
  'react/links.ts',
  'react/primitives.tsx',
  'react/icons.tsx',
  'assets/favicon.svg',
]
// Adapters for third-party UI libraries: copied only into apps that depend on one of the packages.
const ADAPTERS = [
  { file: 'adapters/rainbowkit.ts', deps: ['@rainbow-me/rainbowkit'] },
  { file: 'adapters/solana-wallet-adapter.css', deps: ['@solana/wallet-adapter-react-ui'] },
  { file: 'adapters/html2canvas.ts', deps: ['html2canvas'] },
  { file: 'adapters/sonner.css', deps: ['sonner'] },
  { file: 'adapters/connectkit.ts', deps: ['connectkit'] },
  { file: 'adapters/reown.ts', deps: ['@web3modal/ethers', '@web3modal/wagmi', '@reown/appkit'] },
  { file: 'adapters/mantine.ts', deps: ['@mantine/core'] },
  // chart.ts also serves apps that draw on a plain canvas, so every React app gets it.
  { file: 'adapters/chart.ts', deps: ['react'] },
]
const MARKER = 'QN-KIT.md'
const marker = `# Quicknode sample app kit (vendored copy)

Do not edit these files here. They are copied from
[\`sample-dapps/_qn-app-kit\`](https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/_qn-app-kit),
which documents the standard. To change them, edit the source and run:

    node scripts/sync-qn-app-kit.mjs --all
`

const args = process.argv.slice(2)
const check = args.includes('--check')
const all = args.includes('--all')
const targets = args.filter((a) => !a.startsWith('--'))

// A plain-HTML app (no React) served from public/ gets only the CSS and favicon, in public/qn-kit.
const STATIC_FILES = ['index.css', 'qn-app-kit.css', 'qn-app-shell.css', 'assets/favicon.svg']
function isStatic(appDir, deps) {
  return !('react' in deps) && fs.existsSync(path.join(appDir, 'public'))
}

function kitDest(appDir, deps = {}) {
  if (isStatic(appDir, deps)) return path.join(appDir, 'public/qn-kit')
  for (const rel of ['src/qn-kit', 'qn-kit']) {
    if (fs.existsSync(path.join(appDir, rel, MARKER))) return path.join(appDir, rel)
  }
  return path.join(appDir, fs.existsSync(path.join(appDir, 'src')) ? 'src/qn-kit' : 'qn-kit')
}

function appsWithKit() {
  const out = []
  const walk = (dir, depth) => {
    if (depth > 4) return
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name === 'node_modules' || e.name.startsWith('.') || e.name === '_qn-app-kit') continue
      const p = path.join(dir, e.name)
      if (e.name === 'qn-kit' && fs.existsSync(path.join(p, MARKER))) {
        out.push(['src', 'public'].includes(path.basename(dir)) ? path.dirname(dir) : dir)
      } else walk(p, depth + 1)
    }
  }
  walk(root, 0)
  return out
}

const apps = all ? appsWithKit() : targets.map((t) => path.resolve(t))
if (!apps.length) {
  console.error(all ? 'No app has the kit yet.' : 'Usage: sync-qn-app-kit.mjs <appDir>… | --all [--check]')
  process.exit(all ? 0 : 1)
}

let drift = 0
for (const app of apps) {
  if (!fs.existsSync(path.join(app, 'package.json'))) {
    console.error(`skip ${path.relative(root, app)}: no package.json`)
    continue
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(app, 'package.json'), 'utf8'))
  const deps = { ...pkg.dependencies, ...pkg.devDependencies }
  const dest = kitDest(app, deps)
  const files = isStatic(app, deps)
    ? STATIC_FILES
    : [...FILES, ...ADAPTERS.filter((a) => a.deps.some((d) => d in deps)).map((a) => a.file)]
  const want = new Map(files.map((f) => [f, fs.readFileSync(path.join(kitDir, f), 'utf8')]))
  want.set(MARKER, marker)
  const changed = []
  for (const [rel, body] of want) {
    const file = path.join(dest, rel)
    const have = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null
    if (have === body) continue
    changed.push(rel)
    if (!check) {
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, body)
    }
  }
  const where = path.relative(root, dest)
  if (!changed.length) console.log(`ok      ${where}`)
  else if (check) {
    drift++
    console.log(`DRIFT   ${where}: ${changed.join(', ')}`)
  } else console.log(`updated ${where}: ${changed.length} file(s)`)
}
if (check && drift) {
  console.error(`\n${drift} app(s) out of date. Run: node scripts/sync-qn-app-kit.mjs --all`)
  process.exit(1)
}
