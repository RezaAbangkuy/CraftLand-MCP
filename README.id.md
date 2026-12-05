<div align="center">

# CraftLand MCP

**Proxy MCP transparan untuk Craftland Studio.**
Lebih sedikit bolak-balik. Lebih hemat konteks. Semua tool tetap ada.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[English](README.md) | **Bahasa Indonesia** | [Bahasa Melayu](docs/translations/README.ms.md) | [简体中文](docs/translations/README.zh-CN.md) | [日本語](docs/translations/README.ja.md) | [العربية](docs/translations/README.ar.md) | [Español](docs/translations/README.es.md) | [Français](docs/translations/README.fr.md) | [Deutsch](docs/translations/README.de.md) | [Português (BR)](docs/translations/README.pt-BR.md) | [Русский](docs/translations/README.ru.md)

</div>

---

CraftLand MCP berada di antara agen AI kamu dan server MCP `craftland_studio`. Proxy ini menyalin semua tool, resource, dan prompt-nya, lalu menambah batching, pencarian tool, dan cache baca supaya agen butuh lebih sedikit bolak-balik dan lebih hemat konteks.

```mermaid
flowchart LR
    A["Agen AI<br/>Claude Code, Codex, Cursor..."] -- stdio --> P["CraftLand MCP<br/>proxy"]
    P -- "URL atau command" --> C["Server MCP<br/>Craftland Studio"]
    P -.-> X["batch · cari tool<br/>cache baca · tool file"]
```

## Kenapa pakai ini

| Tanpa proxy | Dengan CraftLand MCP |
|---|---|
| Satu tool call per bolak-balik | `proxy_batch` menjalankan sampai 50 call dalam satu request |
| Agen memuat 104 schema tool untuk menemukan yang tepat | `proxy_find_tools` mencari berdasarkan kata kunci atau kategori |
| Lookup statis yang sama diulang-ulang | Cache baca menjawabnya selama lima menit |
| Edit script di disk berarti menutup editor | `proxy_write_asset` mengeditnya selagi editor tetap terbuka |
| Tool yang merusak selalu bisa dipakai | `CRAFTLAND_DENY` menyembunyikan dan memblokir yang kamu daftarkan |

## Mulai cepat

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Ganti `PORT` dengan port server MCP Craftland kamu. Untuk Windows, client lain, dan setup berbasis command, lihat [Instalasi](#instalasi).

## Daftar isi

- [Fitur](#fitur)
- [Status](#status)
- [Instalasi](#instalasi)
- [Tool](#tool)
- [FAQ](#faq)
- [Dokumentasi](#dokumentasi)
- [Pengembangan](#pengembangan)

## Fitur

### Mirror seluruh server

- Menyalin **semua** tool, resource (`instructions://...`, `schema://...`), dan prompt dari server Craftland asli saat start. Tidak ada yang ditulis manual: kalau Craftland menambah atau mengubah tool, proxy ikut. Saat ini jumlahnya 104 tool, daftarnya ada di [docs/id/tools.md](docs/id/tools.md).
- Meneruskan `instructions` server dan notifikasi `list_changed`, jadi client otomatis memperbarui daftar tool.
- Reconnect ke Craftland satu kali kalau koneksi putus, lalu mengulang panggilannya.
- Hasil diteruskan apa adanya, termasuk gambar dari `camera-screenshot` dan `ui-snapshot`.

### Kerja lebih cepat

- `proxy_batch` menjalankan sampai 50 tool call dalam satu request, berurutan atau paralel. Berhenti di error pertama kecuali `stopOnError` bernilai `false`.
- `proxy_find_tools` mencari katalog berdasarkan kata kunci atau kategori dan mengembalikan nama, deskripsi singkat, dan argumen wajib, jadi agen tidak perlu memuat 104 schema sekaligus.
- Cache baca menyimpan lookup statis (`entity-type-schemas-get`, `component-schema-get`, semua `eca-list-*` / `eca-get-*`, `scene-map-list`, dan sejenisnya) selama lima menit. Tool yang tampak seperti operasi tulis langsung mengosongkan cache.

### Edit file tanpa menutup Craftland

Isi `CRAFTLAND_PROJECT_DIR` dengan folder project kamu (yang berisi `Assets/`) dan proxy menambah tiga tool file:

- `proxy_write_asset` mengedit aset teks seperti script ECA `.fcg` langsung di disk selagi editor tetap terbuka. Tool ini menyimpan salinan editor dulu, menulis file (versi sebelumnya di-backup), me-refresh aset di editor, lalu melaporkan apakah editor sudah melihat isi baru dan ada error editor baru atau tidak. Line ending yang sudah ada dipertahankan.
- `proxy_restore_asset` mengembalikan versi dari backup.
- `proxy_sync_assets` me-refresh sekaligus semua file di `Assets/` yang diubah pihak lain di disk (git pull, editor eksternal).

Penulisan dibatasi di `Assets/`. Backup disimpan di `.craftland-mcp/` dalam folder project; tambahkan ke `.gitignore`.

### Tetap terkontrol

- `CRAFTLAND_DENY` menyembunyikan dan memblokir tool yang kamu daftarkan, misalnya `asset-delete`. Tool yang diblokir juga gagal di dalam `proxy_batch`.
- Timeout panjang (default 10 menit) untuk tool lambat seperti `game-build`.
- Log hanya ke stderr, jadi tidak merusak stream MCP di stdout.

Lihat [Konfigurasi](docs/id/configuration.md) untuk semua opsi.

## Status

Proxy ini dicakup tes otomatis yang berjalan terhadap server upstream tiruan: mirror tool dan resource, penerusan call, deny list, cache, `proxy_batch`, dan `proxy_find_tools`. Itu termasuk tool file. Proxy ini **belum** diverifikasi end to end terhadap instalasi Craftland Studio sungguhan, karena cara server MCP Craftland diekspos (URL atau command) tergantung setup kamu. Kalau ada masalah di instalasi nyata, silakan [buka issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues).

## Instalasi

### 1. Install

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git
cd CraftLand-MCP
npm install
```

Butuh Node.js 20 atau lebih baru.

### 2. Cari tahu cara client menjalankan Craftland

Buka config MCP client kamu dan lihat entry `craftland_studio` yang sudah ada. Isinya **URL** atau **command beserta argumen**. Proxy butuh informasi yang sama:

| Entry Craftland | Setting proxy |
|---|---|
| URL, misalnya `http://localhost:PORT/mcp` | `CRAFTLAND_MCP_URL` |
| command dan args | `CRAFTLAND_MCP_COMMAND` dan `CRAFTLAND_MCP_ARGS` |
| opsional: folder project kamu (berisi `Assets/`) | `CRAFTLAND_PROJECT_DIR` |

### 3. Daftarkan proxy

Ganti entry `craftland_studio` yang asli dengan proxy ini supaya tool tidak muncul dobel.

**Claude Code**

```bash
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node /path/absolut/ke/CraftLand-MCP/src/index.js
```

**Codex CLI** (`~/.codex/config.toml`)

```toml
[mcp_servers.craftland]
command = "node"
args = ["/path/absolut/ke/CraftLand-MCP/src/index.js"]
env = { CRAFTLAND_MCP_URL = "http://localhost:PORT/mcp" }
```

**Client lain (Cursor, Claude Desktop, dll.)**

```json
{
  "mcpServers": {
    "craftland": {
      "command": "node",
      "args": ["/path/absolut/ke/CraftLand-MCP/src/index.js"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Di Windows pakai path seperti `C:/Users/kamu/CraftLand-MCP/src/index.js`.

### 4. Restart client

Saat start, proxy mencetak `proxying N tools` ke stderr. Minta agen memanggil `proxy_find_tools` tanpa argumen untuk melihat daftar kategori.

## Tool

Proxy menampilkan semua tool Craftland ditambah tool miliknya sendiri.

| Kategori | Jumlah tool |
|---|---|
| Asset | 14 |
| Entitas dan komponen | 12 |
| Buat aset baru | 11 |
| Prefab | 5 |
| Scene, kamera, UI | 9 |
| Timeline | 8 |
| Behavior tree dan definisi | 5 |
| Katalog ECA | 12 |
| Graph dan script ECA | 17 |
| Registrasi FC | 3 |
| Game dan editor | 8 |
| **Di-mirror dari Craftland** | **104** |
| Tool proxy: `proxy_batch`, `proxy_find_tools` | 2 |
| Tool file, hanya dengan `CRAFTLAND_PROJECT_DIR`: `proxy_write_asset`, `proxy_restore_asset`, `proxy_sync_assets` | 3 |

Daftar lengkap beserta deskripsinya ada di [docs/id/tools.md](docs/id/tools.md).

Contoh panggilan `proxy_batch`:

```json
{
  "calls": [
    { "name": "asset-import", "arguments": { "sourcePaths": ["C:\\Downloads\\hero.fbx"], "directoryPath": "Assets/Models" } },
    { "name": "asset-refresh", "arguments": { "targets": ["Assets/Models"] } },
    { "name": "asset-list", "arguments": { "assetType": "mesh" } }
  ]
}
```

## FAQ

**Apakah ini menggantikan server MCP Craftland?**
Tidak. Proxy terhubung ke server itu lalu menampilkannya kembali, jadi Craftland Studio tetap harus berjalan dan bisa dijangkau. Ganti entry asli di config client dengan proxy ini supaya tool tidak muncul dobel.

**Apakah proxy membuka port jaringan?**
Tidak. Proxy berkomunikasi dengan client lewat stdio saja dan tidak membuka port sendiri. Lihat [kebijakan keamanan](SECURITY.md).

**Bagaimana kalau Craftland menambah atau mengubah tool?**
Tidak perlu berbuat apa-apa. Tool ditemukan saat start, bukan ditulis manual, dan notifikasi `list_changed` diteruskan supaya client memperbarui sendiri.

**Bisakah saya mencegah agen menghapus aset?**
Bisa. Isi `CRAFTLAND_DENY=asset-delete` (pisahkan dengan koma untuk beberapa tool). Tool yang diblokir disembunyikan dari daftar tool dan juga gagal di dalam `proxy_batch`.

**Ke mana log dikirim?**
Ke stderr dengan awalan `[craftland-mcp]`, jadi tidak tercampur dengan stream MCP di stdout.

## Dokumentasi

| Topik | Panduan |
|---|---|
| **Setup dan penggunaan** | [Konfigurasi](docs/id/configuration.md) · [Daftar tool](docs/id/tools.md) |
| **Proyek** | [Kontribusi](CONTRIBUTING.md) · [Kode Etik](CODE_OF_CONDUCT.md) · [Kebijakan keamanan](SECURITY.md) · [Changelog](CHANGELOG.md) |
| **Untuk agen AI** | [llms.txt](llms.txt): referensi ringkas yang menghemat token |
| **English** | [README](README.md) · [Configuration](docs/configuration.md) · [Tool catalog](docs/tools.md) |
| **Bahasa lain** | README singkat di [docs/translations](docs/translations): Melayu, 简体中文, 日本語, العربية, Español, Français, Deutsch, Português (BR), Русский |

## Pengembangan

```bash
npm install
npm test
```

```
src/index.js     server proxy: koneksi upstream, penerusan request
src/extras.js    fitur khusus proxy: cache baca, proxy_batch, proxy_find_tools
src/files.js     tool file: proxy_write_asset, proxy_restore_asset, proxy_sync_assets
test/            server upstream tiruan dan tes end-to-end proxy
docs/            konfigurasi dan katalog tool (Inggris dan Indonesia), terjemahan singkat
llms.txt         referensi ringkas untuk agen AI
```

Kontribusi sangat diterima. Baca [CONTRIBUTING.md](CONTRIBUTING.md) dulu.

---

<div align="center">

[Laporkan masalah](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) · [Laporkan celah keamanan](SECURITY.md) · Lisensi MIT

</div>
