# Contributing / Kontribusi

## English

Thanks for helping improve CraftLand MCP. By taking part you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

1. Fork the repository and create a branch from `main`.
2. Install and run the tests:
   ```bash
   npm install
   npm test
   ```
3. Keep changes focused. Proxy-only behavior belongs in `src/extras.js`; file tools belong in `src/files.js`; connection and forwarding logic belongs in `src/index.js`.
4. Add or update a test in `test/proxy.test.js` for every behavior change. Tests run against the mock server in `test/fake-upstream.js`, so they need no Craftland install.
5. If you add or change a user-facing option, update both languages: `README.md` / `README.id.md` and the files in `docs/` and `docs/id/`.
6. Add a line under `Unreleased` in [CHANGELOG.md](CHANGELOG.md).
7. Open a pull request that describes what changed and why. The pull request template lists the checks.

Found a bug? Open an issue and include your Node version, how your client starts Craftland (URL or command) and the stderr output of the proxy. Have an idea? Use the feature request template.

### Where each request goes

| What you have | Where it goes |
|---|---|
| A bug or unexpected behavior | [Open an issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues/new/choose) with the bug report template: Node version, your client, how it starts Craftland (URL or command) and the `[craftland-mcp]` lines from stderr. |
| A question or setup help | Read [Setup](README.md#setup), the [FAQ](README.md#faq) and [Configuration](docs/configuration.md) first. Still stuck? Open an issue and describe what you are trying to do (see [SUPPORT.md](SUPPORT.md)). |
| An idea or a new feature | Open an issue with the feature request template before writing code, so we can agree on it first. The proxy mirrors Craftland and only adds a few tools of its own. |
| A security problem | Do not open a public issue. Use **Report a vulnerability** in the Security tab, as described in the [security policy](SECURITY.md). |
| A change to an existing tool (`CraftLand_*`) | A pull request. Batching, tool search and the cache are in `src/extras.js`, file tools in `src/files.js` and `src/search.js`, diagnosis in `src/diagnose.js`. Add a test, update `docs/tools.md` and `docs/id/tools.md`, and add a line under `Unreleased` in the changelog. |
| A change to an option or environment variable | A pull request that also updates `docs/configuration.md`, `docs/id/configuration.md` and both READMEs. |
| A typo or a docs fix | A pull request. For README and `docs/` changes keep English and Bahasa Indonesia in step. Short translations live in `docs/translations`. |
| A result from a real Craftland Studio install | An issue. This is the most useful help right now, because the proxy is only tested against a mock server. |
| A problem in Craftland Studio itself, or in one of its mirrored tools | Not this repository. The proxy passes those through untouched, so report it to Craftland through its own channels. |

Not sure which one fits? Open an issue and we will point you to the right place.

## Bahasa Indonesia

Terima kasih sudah membantu mengembangkan CraftLand MCP. Dengan berpartisipasi, kamu setuju mengikuti [Kode Etik](CODE_OF_CONDUCT.md).

1. Fork repository dan buat branch dari `main`.
2. Install dan jalankan tes:
   ```bash
   npm install
   npm test
   ```
3. Jaga perubahan tetap fokus. Perilaku khusus proxy ada di `src/extras.js`; tool file ada di `src/files.js`; logika koneksi dan penerusan ada di `src/index.js`.
4. Tambah atau perbarui tes di `test/proxy.test.js` untuk setiap perubahan perilaku. Tes berjalan terhadap server tiruan di `test/fake-upstream.js`, jadi tidak butuh instalasi Craftland.
5. Kalau menambah atau mengubah opsi yang terlihat pengguna, perbarui kedua bahasa: `README.md` / `README.id.md` dan file di `docs/` dan `docs/id/`.
6. Tambahkan satu baris di bawah `Unreleased` pada [CHANGELOG.md](CHANGELOG.md).
7. Buka pull request yang menjelaskan apa yang berubah dan alasannya. Template pull request berisi daftar pengecekannya.

Menemukan bug? Buka issue dan sertakan versi Node, cara client menjalankan Craftland (URL atau command), dan output stderr proxy. Punya ide? Pakai template feature request.

### Permintaan ke mana

| Yang kamu punya | Ke mana |
|---|---|
| Bug atau perilaku yang aneh | [Buka issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues/new/choose) dengan template bug report: versi Node, client yang dipakai, cara client menjalankan Craftland (URL atau command), dan baris `[craftland-mcp]` dari stderr. |
| Pertanyaan atau bantuan setup | Baca dulu [Instalasi](README.id.md#instalasi), [FAQ](README.id.md#faq), dan [Konfigurasi](docs/id/configuration.md). Masih buntu? Buka issue dan ceritakan apa yang mau kamu capai (lihat [SUPPORT.md](SUPPORT.md)). |
| Ide atau fitur baru | Buka issue dengan template feature request sebelum menulis kode, supaya kita sepakat dulu. Proxy ini me-mirror Craftland dan hanya menambah beberapa tool sendiri. |
| Masalah keamanan | Jangan buka issue publik. Pakai **Report a vulnerability** di tab Security, seperti dijelaskan di [kebijakan keamanan](SECURITY.md). |
| Perubahan pada tool yang sudah ada (`CraftLand_*`) | Pull request. Batch, pencarian tool, dan cache ada di `src/extras.js`, tool file di `src/files.js` dan `src/search.js`, diagnosis di `src/diagnose.js`. Tambah tes, perbarui `docs/tools.md` dan `docs/id/tools.md`, lalu tambah satu baris di bawah `Unreleased` pada changelog. |
| Perubahan opsi atau environment variable | Pull request yang juga memperbarui `docs/configuration.md`, `docs/id/configuration.md`, dan kedua README. |
| Typo atau perbaikan dokumentasi | Pull request. Untuk perubahan README dan `docs/`, jaga bahasa Inggris dan Indonesia tetap sejalan. Terjemahan singkat ada di `docs/translations`. |
| Hasil dari instalasi Craftland Studio yang asli | Issue. Ini bantuan yang paling berguna sekarang, karena proxy baru dites terhadap server tiruan. |
| Masalah di Craftland Studio sendiri, atau di salah satu tool hasil mirror | Bukan di repository ini. Proxy meneruskannya apa adanya, jadi laporkan ke Craftland lewat kanal resminya. |

Nggak yakin harus ke mana? Buka issue, nanti kami arahkan ke tempat yang tepat.
