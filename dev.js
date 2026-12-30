// npm run dev — menjalankan server game dan Vite sekaligus.
require('./server.js');

(async () => {
  const { createServer, build } = await import('vite');
  // alamat jaringan (port 3000) memakai hasil build, jadi disiapkan juga
  // watch: pemain di port 3000 ikut mendapat tampilan terbaru, tidak tertinggal dari server
  await build({ logLevel: 'warn', build: { watch: {} } });
  const vite = await createServer({
    // alamat /admin sama seperti di server asli
    plugins: [{ name: 'admin-url', configureServer: s => { s.middlewares.use((req, res, next) => { if (req.url === '/admin') req.url = '/admin.html'; next(); }); } }]
  });
  await vite.listen();
  console.log('\nUntuk mencoba, buka:');
  vite.printUrls();
})();
