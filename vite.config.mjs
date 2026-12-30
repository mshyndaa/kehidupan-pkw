// Saat pengembangan, /api dan /data/custom.js diteruskan ke server game (server.js).
import { defineConfig } from 'vite';

const api = `http://127.0.0.1:${process.env.PORT || 3000}`;

export default defineConfig({
  server: {
    port: 5180, strictPort: true,
    // file rahasia tidak boleh dibaca lewat server pengembangan
    fs: { deny: ['.env', '.env.*', '**/data/admin.json*', '**/data/custom.json*', '**/data/rooms.json*'] },
    proxy: Object.fromEntries(['/api', '/data/custom.js'].map(p => [p, { target: api, changeOrigin: false }]))
  },
  build: {
    chunkSizeWarningLimit: 800,
    rollupOptions: { input: ['index.html', 'admin.html'] }
  }
});
