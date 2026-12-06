# Changelog

All notable changes are listed here. / Semua perubahan penting dicatat di sini.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- `CRAFTLAND_PREFIX=on` (off by default): lists every mirrored Craftland tool with the `CraftLand_` prefix (for example `CraftLand_asset-list`), so all tools of this proxy start with `CraftLand_`. Only the name the client sees changes; with the prefix on, calls (also inside `CraftLand_batch`) and `CRAFTLAND_DENY` accept both the prefixed and the bare name. `doctor` reports it and no longer calls a prefixed deny entry unknown. `test/prefix.test.js`. / `CRAFTLAND_PREFIX=on` (default mati): semua tool mirror Craftland tampil dengan awalan `CraftLand_` (misalnya `CraftLand_asset-list`), jadi semua tool proxy ini berawalan `CraftLand_`. Yang berubah cuma nama yang dilihat client; kalau awalan aktif, call (juga di dalam `CraftLand_batch`) dan `CRAFTLAND_DENY` menerima nama berawalan maupun nama polos. `doctor` melaporkannya dan tidak lagi menganggap entri deny berawalan sebagai tool yang tidak dikenal. `test/prefix.test.js`.
- Update check: on start the proxy asks GitHub for the version in `package.json` on `main` (at most once every 12 hours) and logs how to update when a newer one exists; `doctor` shows it too. `CRAFTLAND_UPDATE_CHECK=off` turns it off. / Cek update: pas start proxy nanya GitHub versi di `package.json` branch `main` (paling sering sekali per 12 jam) dan nulis di log cara update kalau ada yang lebih baru; `doctor` juga nampilin. `CRAFTLAND_UPDATE_CHECK=off` mematikannya.
- `CRAFTLAND_AUTO_UPDATE=on` (off by default): applies the update for a clone (`git pull --ff-only` on a clean tree, then `npm install`), a global install, or an `npx` cache (entry removed on exit). The new version is used from the next start of your client. `test/update.test.js`. / `CRAFTLAND_AUTO_UPDATE=on` (default mati): meng-update clone (`git pull --ff-only` kalau bersih, lalu `npm install`), install global, atau cache `npx` (entry dihapus pas keluar). Versi baru dipakai mulai start client berikutnya. `test/update.test.js`.
- README (English and Indonesian) and `llms.txt` now explain what Craftland is, link the official site (https://ffcraftland.garena.com), and have a copy-paste install prompt for an AI agent. / README (Inggris dan Indonesia) dan `llms.txt` sekarang menjelaskan apa itu Craftland, menautkan website resminya (https://ffcraftland.garena.com), dan punya prompt install siap tempel untuk agen AI.
- `CraftLand_search_assets` can now find files, not only text: `name` matches part of the path in any subfolder, `ext` limits to one extension, and with no `query` it lists the matching files. Useful to locate a script or UI file when the folder is forgotten. / `CraftLand_search_assets` sekarang bisa mencari file, bukan hanya teks: `name` mencocokkan sebagian path di subfolder mana pun, `ext` membatasi ke satu ekstensi, dan tanpa `query` hasilnya daftar file yang cocok. Berguna buat nemuin script atau file UI saat lupa foldernya.
- Automatic reconnect: if Craftland is closed or crashes, the next call reconnects by itself. A read is repeated once; a write is not repeated, and the error says so. / Reconnect otomatis: kalau Craftland ditutup atau crash, call berikutnya nyambung ulang sendiri. Call baca diulang sekali; call tulis tidak diulang, dan pesan errornya menjelaskan itu.
- Late start: if Craftland is not ready, the proxy starts after `CRAFTLAND_CONNECT_WAIT_MS` (default 8000), lists its own `CraftLand_*` tools, keeps retrying in the background and sends a tool list update once Craftland answers. / Start telat: kalau Craftland belum siap, proxy start setelah `CRAFTLAND_CONNECT_WAIT_MS` (default 8000), menampilkan tool `CraftLand_*` miliknya, terus mencoba di latar belakang, dan mengirim update daftar tool begitu Craftland menjawab.
- Cancel: a call cancelled by the client is cancelled upstream too, and a cancelled `CraftLand_batch` does not start its remaining calls. / Cancel: call yang dibatalkan client ikut dibatalkan di upstream, dan `CraftLand_batch` yang dibatalkan tidak memulai sisa call-nya.
- `CRAFTLAND_HEARTBEAT_MS` (default 15000): progress ping to the client while a call runs, so clients that reset their timeout on progress keep waiting. / `CRAFTLAND_HEARTBEAT_MS` (default 15000): ping progress ke client selama call jalan, supaya client yang me-reset timeout saat ada progress tetap menunggu.
- `test/search.test.js` and `test/resilience.test.js`. / `test/search.test.js` dan `test/resilience.test.js`.
- Install without cloning: `npx -y github:RezaAbangkuy/CraftLand-MCP` (and `npm install -g github:RezaAbangkuy/CraftLand-MCP` for a `craftland-mcp` command). Both were run against this repository on Node 22. / Install tanpa clone: `npx -y github:RezaAbangkuy/CraftLand-MCP` (dan `npm install -g github:RezaAbangkuy/CraftLand-MCP` untuk perintah `craftland-mcp`). Keduanya sudah dicoba terhadap repo ini di Node 22.
- README Setup (English and Indonesian) now has copy-paste configs for Claude Code, Codex CLI, Gemini CLI, Qwen Code, OpenCode, Cursor, VS Code with Copilot, Cline, Roo Code, Kilo Code, Continue, Windsurf, Zed, Antigravity and Claude Desktop, notes for Windows, Linux, macOS and WSL, a section on 9Router and other model routers, what does not work, update and remove steps, and a troubleshooting table. The config shapes come from each client's public docs and have not been tested one by one. / Instalasi di README (Inggris dan Indonesia) sekarang punya config siap copy-paste buat Claude Code, Codex CLI, Gemini CLI, Qwen Code, OpenCode, Cursor, VS Code dengan Copilot, Cline, Roo Code, Kilo Code, Continue, Windsurf, Zed, Antigravity, dan Claude Desktop, catatan Windows, Linux, macOS, dan WSL, bagian soal 9Router dan router model lain, apa yang nggak bisa, langkah update dan hapus, serta tabel pemecahan masalah. Bentuk config diambil dari dokumentasi publik tiap client dan belum dites satu per satu.
- A copy-paste prompt in the README that lets an AI agent install the proxy, and an "Install (for AI agents)" section in `llms.txt`. / Prompt siap tempel di README supaya agen AI bisa memasang proxy, dan bagian "Install (for AI agents)" di `llms.txt`.
- Creator credit for RezaResduy: a header in every source file, `src/brand.js`, a line in the startup log and at the end of `doctor`, and a note in the description of every `CraftLand_*` tool. Results of mirrored Craftland tools are not changed. / Kredit pembuat RezaResduy: header di setiap file source, `src/brand.js`, satu baris di log startup dan di akhir `doctor`, serta catatan di deskripsi tiap tool `CraftLand_*`. Hasil tool Craftland yang di-mirror tidak diubah.
- `CRAFTLAND_CREDIT=off` lets users hide the runtime credit (startup log, `doctor`, tool descriptions). The `LICENSE`, `NOTICE` and source headers are not affected. / `CRAFTLAND_CREDIT=off` memungkinkan pengguna menyembunyikan kredit saat proxy jalan (log startup, `doctor`, deskripsi tool). `LICENSE`, `NOTICE`, dan header source tidak terpengaruh.
- `NOTICE` file with the attribution notice that must travel with copies and derivatives. / File `NOTICE` berisi catatan atribusi yang harus ikut di setiap salinan dan turunan.
- `test/brand.test.js`: fails if a source file loses its creator header or if `LICENSE` or `NOTICE` go missing, and covers the credit on/off setting. / `test/brand.test.js`: gagal kalau header pembuat hilang dari file source atau `LICENSE` dan `NOTICE` hilang, dan mencakup pengaturan kredit on/off.

### Fixed
- Read tools such as `asset-list`, `asset-get`, `asset-entity-get` and `asset-store-search` were treated as writes, because the write check matched `set-` inside `asset-`. Every such read emptied the read cache and was not repeated after a lost connection. Only names that start with, or contain a `-` before, `set-` or `add-` count as writes now. / Tool baca seperti `asset-list`, `asset-get`, `asset-entity-get`, dan `asset-store-search` dianggap tool tulis, karena pengecekan tulis cocok dengan `set-` di dalam `asset-`. Tiap baca seperti itu mengosongkan cache baca dan tidak diulang setelah koneksi putus. Sekarang hanya nama yang diawali atau punya `-` sebelum `set-` atau `add-` yang dihitung sebagai tulis.
- `doctor` reported a `CRAFTLAND_DENY` entry written with the `CraftLand_` prefix as an unknown tool when `CRAFTLAND_PREFIX=on`. / `doctor` melaporkan entri `CRAFTLAND_DENY` berawalan `CraftLand_` sebagai tool tidak dikenal saat `CRAFTLAND_PREFIX=on`.
- `CraftLand_write_asset` refuses to edit a file that is not valid UTF-8 and leaves it untouched, so its characters (and its backup) are no longer damaged. / `CraftLand_write_asset` menolak mengedit file yang bukan UTF-8 yang valid dan membiarkannya utuh, jadi karakternya (dan backup-nya) tidak lagi rusak.
- `CraftLand_diagnose` no longer moves its "since last call" mark when the console could not be read, so unread errors show up on the next call. / `CraftLand_diagnose` tidak lagi menggeser penanda "sejak call terakhir" kalau console gagal dibaca, jadi error yang belum terbaca muncul di call berikutnya.
- `CraftLand_diagnose` now finds the file and line when the folder name contains spaces (for example `My Scripts/`). / `CraftLand_diagnose` sekarang menemukan file dan baris walau nama foldernya berspasi (misalnya `My Scripts/`).
- Tools that change something (`requirement-intake-report`, `game-console-clear`, and names with `report`, `clear`, `reset` or `subscribe`) are no longer repeated after a lost connection. / Tool yang mengubah sesuatu (`requirement-intake-report`, `game-console-clear`, dan nama yang mengandung `report`, `clear`, `reset`, atau `subscribe`) tidak lagi diulang setelah koneksi putus.
- `CraftLand_search_assets` says so when `CRAFTLAND_PROJECT_DIR` has no `Assets` folder, instead of "no matching files", and `project` accepts a full path to pick between two projects with the same folder name. / `CraftLand_search_assets` menyebutkan kalau `CRAFTLAND_PROJECT_DIR` tidak punya folder `Assets`, bukan sekadar "no matching files", dan `project` menerima path lengkap untuk memilih antara dua project yang nama foldernya sama.
- Reconnect closes the old link, so no Craftland process is left hanging in command mode. / Reconnect menutup koneksi lama, jadi tidak ada proses Craftland yang tersisa menggantung di mode command.
- After Craftland was closed or crashed, the next call failed with `Not connected` instead of reconnecting. The proxy now reconnects on its own (see Added). / Setelah Craftland ditutup atau crash, call berikutnya gagal dengan `Not connected`, bukan nyambung ulang. Sekarang proxy nyambung ulang sendiri (lihat Added).

### Changed
- **Breaking:** the proxy's own tools were renamed from `proxy_*` to `CraftLand_*` (`CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose`, `CraftLand_write_asset`, `CraftLand_restore_asset`, `CraftLand_sync_assets`, `CraftLand_search_assets`). The old names are gone; update any prompts or scripts that call them. / **Breaking:** tool milik proxy diganti namanya dari `proxy_*` menjadi `CraftLand_*`. Nama lama sudah tidak ada; perbarui prompt atau script yang memanggilnya.
- `test/bugs.test.js` covers the fixes above. / `test/bugs.test.js` mencakup perbaikan di atas.
- The README quick start and the `doctor` examples now use `npx` instead of a clone. Cloning is still supported (way C in Setup). / Mulai cepat di README dan contoh `doctor` sekarang pakai `npx`, bukan clone. Clone tetap didukung (cara C di Instalasi).
- `docs/configuration.md`, `docs/id/configuration.md`, `docs/tool-index.md` and `docs/id/tool-index.md`: client setup now uses the `npx` install and covers the terminal agents (Claude Code, Codex CLI, Gemini CLI, Qwen Code, OpenCode); the tool index lists the mirrored tools with the `CraftLand_` prefix; new section on `CRAFTLAND_PREFIX`. / `docs/configuration.md`, `docs/id/configuration.md`, `docs/tool-index.md`, dan `docs/id/tool-index.md`: setup client sekarang memakai install `npx` dan mencakup terminal agent (Claude Code, Codex CLI, Gemini CLI, Qwen Code, OpenCode); indeks tool menulis tool mirror dengan awalan `CraftLand_`; ada bagian baru soal `CRAFTLAND_PREFIX`.
- License changed from MIT to Apache 2.0, which keeps the copyright and `NOTICE` attribution with every redistribution and adds a patent grant. Copies obtained before this change stay under MIT. / Lisensi diganti dari MIT ke Apache 2.0, yang mewajibkan atribusi hak cipta dan `NOTICE` ikut di setiap redistribusi serta menambah hibah paten. Salinan yang diambil sebelum perubahan ini tetap berlisensi MIT.
- README FAQ (English and Indonesian) now answers what works today: editing while the editor is open, undo, `git pull` sync, diagnosing errors, supported clients, using and forking the project, and hiding the credit. The playtest answer now says what the proxy can and cannot do. / FAQ README (Inggris dan Indonesia) sekarang menjawab apa yang sudah bisa: edit saat editor terbuka, undo, sync `git pull`, diagnosis error, client yang didukung, memakai dan mem-fork proyek, dan menyembunyikan kredit. Jawaban soal playtest sekarang menjelaskan apa yang bisa dan tidak bisa dilakukan proxy.
- `src/files.js`: the byte order mark is written as an escape (`\u{FEFF}`) instead of a raw character. Behavior is the same. / `src/files.js`: byte order mark ditulis sebagai escape (`\u{FEFF}`), bukan karakter mentah. Perilakunya sama.

## [0.5.0]

### Added
- `CraftLand_diagnose`: optionally builds, reads the editor console, groups repeated messages, maps each error to a file and line under `Assets/` with the source around it, and can add screenshots. It does not run the game; play the map, then call it. / `CraftLand_diagnose`: build opsional, baca console editor, gabungkan pesan berulang, petakan tiap error ke file dan baris di `Assets/` beserta source di sekitarnya, dan bisa menambah screenshot. Tidak menjalankan game; mainkan map dulu, lalu panggil tool ini.

### Changed
- Tool catalog and configuration docs now cover `CraftLand_search_assets`. / Katalog tool dan dokumentasi konfigurasi sekarang mencakup `CraftLand_search_assets`.

## [0.4.0]

### Added
- `doctor` command: checks the Node version, the connection to Craftland, the deny list and the project folder. / Perintah `doctor`: mengecek versi Node, koneksi ke Craftland, deny list, dan folder project.
- GitHub Actions CI (tests on Node 20 and 22, Ubuntu and Windows), Dependabot, pull request template, feature request template, issue template config, Code of Conduct, `.editorconfig` and `.gitattributes`. / CI GitHub Actions (tes di Node 20 dan 22, Ubuntu dan Windows), Dependabot, template pull request, template feature request, konfigurasi template issue, Kode Etik, `.editorconfig`, dan `.gitattributes`.
- Short README translations in `docs/translations`: Malay, Simplified Chinese, Japanese, Arabic, Spanish, French, German, Brazilian Portuguese and Russian. / README singkat dalam sembilan bahasa di `docs/translations`.
- `llms.txt`: a compact reference for AI agents (how to spend fewer tokens, tools, environment variables). / `llms.txt`: referensi ringkas untuk agen AI (cara hemat token, daftar tool, variabel lingkungan).

### Fixed
- The proxy now starts on Windows, in paths that contain spaces, and when launched through an npm bin symlink. The old entry-point check compared a `file://` URL with a raw path, so `main()` never ran in those cases. / Proxy sekarang berjalan di Windows, di path yang mengandung spasi, dan saat dijalankan lewat symlink bin npm. Pengecekan entry point lama membandingkan URL `file://` dengan path mentah, sehingga `main()` tidak pernah jalan.

### Changed
- README redesigned in both languages: header with badges, "why" table, architecture diagram, table of contents and FAQ. / README didesain ulang di kedua bahasa: header dengan badge, tabel "kenapa", diagram arsitektur, daftar isi, dan FAQ.
- Repository links updated to the new GitHub username. / Link repository diperbarui ke username GitHub yang baru.
- README language bar now lists all eleven languages and links to `llms.txt`. / Bilah bahasa di README kini memuat sebelas bahasa dan menautkan `llms.txt`.

## [0.3.0]

### Added
- File tools, enabled with `CRAFTLAND_PROJECT_DIR`: `CraftLand_write_asset` edits a text asset on disk while Craftland Studio stays open (save, backup, write, refresh, verify), `CraftLand_restore_asset` restores a backup, `CraftLand_sync_assets` refreshes files changed on disk by other tools. / Tool file yang diaktifkan dengan `CRAFTLAND_PROJECT_DIR`: edit aset teks di disk tanpa menutup Craftland Studio, restore backup, dan sync file yang diubah di luar editor.
- `CRAFTLAND_LOG_DELAY_MS` option. / Opsi `CRAFTLAND_LOG_DELAY_MS`.
- Tool catalog, security policy, contributing guide and issue template. / Katalog tool, kebijakan keamanan, panduan kontribusi, dan template issue.

## [0.2.0]

### Added
- `CraftLand_batch`: run up to 50 tool calls in one request, sequentially or in parallel. / Jalankan sampai 50 tool call dalam satu request.
- `CraftLand_find_tools`: search the tool catalog by keyword or category. / Cari katalog tool berdasarkan kata kunci atau kategori.
- Read cache for static lookups, cleared on writes and on `tools/list_changed`; configurable with `CRAFTLAND_CACHE_TTL_MS`. / Cache baca untuk lookup statis.
- Bilingual documentation (English and Indonesian). / Dokumentasi dua bahasa.

## [0.1.0]

### Added
- Transparent proxy that mirrors all tools, resources and prompts of the `craftland_studio` MCP server, discovered at runtime. / Proxy transparan yang meng-mirror semua tool, resource, dan prompt server MCP `craftland_studio`.
- Connection over Streamable HTTP (with SSE fallback) or stdio. / Koneksi lewat Streamable HTTP (fallback SSE) atau stdio.
- Forwarding of server instructions and `list_changed` notifications; one automatic reconnect. / Meneruskan instructions dan notifikasi `list_changed`; satu kali reconnect otomatis.
- `CRAFTLAND_DENY` to hide and block tools. / `CRAFTLAND_DENY` untuk menyembunyikan dan memblokir tool.
