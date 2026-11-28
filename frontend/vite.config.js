import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'


const gitSha = execSync('git rev-parse --short HEAD').toString().trim();


// https://vite.dev/config/


export default defineConfig(({ command, mode, isSsrBuild, isPreview }) => {
  if (command === 'dev') {
    return {
      plugins: [react()],
      server: {
        proxy: {
          '/api': 'http://192.168.0.213:8080',
        },
      },
      define: {
        __GIT_SHA__: JSON.stringify(gitSha),
      },
    }
  } else {
    
    return {
      plugins: [react()],
      server: {
        proxy: {
          '/api': 'https://fishlist.fenna.net',
        },
      },
      define: {
        __GIT_SHA__: JSON.stringify(gitSha),
      },
    }
  }
})