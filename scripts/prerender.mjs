// Renders the React app to static HTML and injects it into dist/index.html,
// so crawlers and link previews see real content without running JavaScript.
import { readFileSync, writeFileSync, rmSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { dirname, resolve } from 'node:path'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const indexPath = resolve(root, 'dist/index.html')
const ssrEntry = resolve(root, 'dist-ssr/entry-server.js')

const { render } = await import(pathToFileURL(ssrEntry).href)
const appHtml = render()

const template = readFileSync(indexPath, 'utf8')
if (!template.includes('<div id="root"></div>')) {
  throw new Error('prerender: <div id="root"></div> not found in dist/index.html')
}
writeFileSync(indexPath, template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`))
rmSync(resolve(root, 'dist-ssr'), { recursive: true, force: true })

console.log(`prerender: injected ${(appHtml.length / 1024).toFixed(1)} KB of HTML into dist/index.html`)
