/**
 * Builds the publishable packages into packages/<name>/dist:
 *   ESM JavaScript via Vite library mode (one module per source file, so
 *   bundlers can tree-shake unused icons), plus .d.ts via tsc.
 *
 *   bun scripts/build.ts && bun scripts/build-packages.ts
 */
import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import { join } from 'node:path'
import { build } from 'vite'

const root = join(import.meta.dir, '..')
const tsc = join(root, 'node_modules/.bin/tsc')

async function lib(pkg: string, entries: Record<string, string>, external: (string | RegExp)[]) {
  const dir = join(root, 'packages', pkg)
  rmSync(join(dir, 'dist'), { recursive: true, force: true })
  await build({
    configFile: false,
    logLevel: 'warn',
    root: dir,
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      minify: false,
      lib: { entry: Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, join(dir, v)])), formats: ['es'] },
      rollupOptions: {
        external,
        output: { preserveModules: true, preserveModulesRoot: join(dir, 'src'), entryFileNames: '[name].js' },
      },
    },
  })
  execFileSync(tsc, ['-p', join(dir, 'tsconfig.json'), '--emitDeclarationOnly', '--declaration', '--noEmit', 'false'], { stdio: 'inherit' })
  console.log(`✓ ${pkg}`)
}

await lib('core', { index: 'src/index.ts', element: 'src/element.ts' }, [])
await lib('react', { index: 'src/index.ts', dynamic: 'src/dynamic.ts' }, ['react', 'react/jsx-runtime', '@maniculeicons/icons'])
