import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../web',
    // The repository-level web directory only holds generated frontend files.
    emptyOutDir: true,
  },
})
