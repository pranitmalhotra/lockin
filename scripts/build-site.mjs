import { readdir, readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { build } from 'esbuild'

const output = new URL('../dist/', import.meta.url)
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
}

const assets = Object.fromEntries(
  await Promise.all(
    (await readdir(output, { recursive: true }))
      .filter((file) => Object.hasOwn(types, extname(file)))
      .map(async (file) => [
        `/${file}`,
        {
          type: types[extname(file)],
          data: (await readFile(new URL(file, output))).toString('base64'),
        },
      ]),
  ),
)

await build({
  entryPoints: ['server/index.js'],
  outfile: 'dist/server/index.js',
  platform: 'browser',
  bundle: true,
  minify: true,
  format: 'esm',
  plugins: [
    {
      name: 'lockin-web-assets',
      setup(plugin) {
        plugin.onResolve({ filter: /^lockin-web-assets$/ }, () => ({
          path: 'lockin-web-assets',
          namespace: 'lockin',
        }))
        plugin.onLoad({ filter: /.*/, namespace: 'lockin' }, () => ({
          loader: 'json',
          contents: JSON.stringify(assets),
        }))
      },
    },
  ],
})
