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
    plugins: [react()],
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