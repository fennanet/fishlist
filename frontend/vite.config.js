import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'


const gitSha = execSync('git rev-parse --short HEAD').toString().trim();
const API_URI = 'http://localhost:8080';


// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
  define: {
    __GIT_SHA__: JSON.stringify(gitSha),
  },
})