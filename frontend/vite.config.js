import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'


const gitSha = execSync('git rev-parse --short HEAD').toString().trim();


// https://vite.dev/config/


export default defineConfig(({ command, mode, isSsrBuild, isPreview }) => {
  const apiTarget =
    command === 'serve' && !isPreview
      ? 'http://localhost:8010'
      : 'https://fishlist.fenna.net'

  return {
    plugins: [react(), stripBunnyFonts()],
    server: {
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
        },
      },
    },
    define: {
      __GIT_SHA__: JSON.stringify(gitSha),
    },
  }
})


function stripBunnyFonts() {
  return {
    name: 'strip-bunny-fonts',
    enforce: 'pre',
    transform(code, id) {
      const file = id.split('?')[0]
      if (!file.includes('webawesome') || !file.endsWith('.css')) return null
      const out = code.replace(
        /@import\s+url\(\s*['"]?https:\/\/fonts\.bunny\.net[^)]*\)\s*;?/g,
        ''
      )
      return out === code ? null : { code: out, map: null }
    },
  }
}