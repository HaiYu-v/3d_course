import { execSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(process.cwd())
const outDir = join(root, 'dist-plugin')

console.log('[build-plugin] 正在构建 3d-vs-workbench 插件前端...')
execSync('npx vite build --config vite.plugin.config.ts', {
  cwd: root,
  stdio: 'inherit',
})

mkdirSync(outDir, { recursive: true })
cpSync(join(root, 'plugin', 'plugin.json'), join(outDir, 'plugin.json'))
cpSync(join(root, 'plugin', 'runner.mjs'), join(outDir, 'runner.mjs'))

if (!existsSync(join(outDir, 'ui', 'index.html'))) {
  throw new Error('构建完成但未找到 dist-plugin/ui/index.html')
}

console.log(`[build-plugin] 插件包已生成：${outDir}`)
