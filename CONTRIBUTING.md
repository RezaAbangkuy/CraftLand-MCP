# Contributing / Kontribusi

## English

Thanks for helping improve CraftLand MCP.

1. Fork the repository and create a branch from `main`.
2. Install and run the tests:
   ```bash
   npm install
   npm test
   ```
3. Keep changes focused. Proxy-only behavior belongs in `src/extras.js`; file tools belong in `src/files.js`; connection and forwarding logic belongs in `src/index.js`.
4. Add or update a test in `test/proxy.test.js` for every behavior change. Tests run against the mock server in `test/fake-upstream.js`, so they need no Craftland install.
5. If you add or change a user-facing option, update both languages: `README.md` / `README.id.md` and the files in `docs/` and `docs/id/`.
6. Open a pull request that describes what changed and why.

Found a bug? Open an issue and include your Node version, how your client starts Craftland (URL or command) and the stderr output of the proxy.

## Bahasa Indonesia

Terima kasih sudah membantu mengembangkan CraftLand MCP.

1. Fork repository dan buat branch dari `main`.
2. Install dan jalankan tes:
   ```bash
   npm install
   npm test
   ```
3. Jaga perubahan tetap fokus. Perilaku khusus proxy ada di `src/extras.js`; tool file ada di `src/files.js`; logika koneksi dan penerusan ada di `src/index.js`.
4. Tambah atau perbarui tes di `test/proxy.test.js` untuk setiap perubahan perilaku. Tes berjalan terhadap server tiruan di `test/fake-upstream.js`, jadi tidak butuh instalasi Craftland.
5. Kalau menambah atau mengubah opsi yang terlihat pengguna, perbarui kedua bahasa: `README.md` / `README.id.md` dan file di `docs/` dan `docs/id/`.
6. Buka pull request yang menjelaskan apa yang berubah dan alasannya.

Menemukan bug? Buka issue dan sertakan versi Node, cara client menjalankan Craftland (URL atau command), dan output stderr proxy.
