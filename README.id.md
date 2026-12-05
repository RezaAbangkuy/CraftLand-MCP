<div align="center">

```text
                         +#####                    #####+
                       #########                  #########
                        #########   ++++++++++   #########
                        +################################+
                         ################################
                      ######################################
                   +######################+++++###############+
                  ###################...............############
       #++      ##################+...................+###########      ++#
      ########+#################+.......................+##########+########
     +########################............................+#################+
     #######################.................................################
      +###################..............@@@@@@@@@..............############+
           #############..............@@@@@@@@@@@@@..............######
           ###########..............@@@@@@@@@@@@@@@@@..............####
          +##########.............@@@@@@@@@@@@@@@@@@@@@..............##+
          +#########............@@@@@@@@@@@@@@@@@@@@@@@@@..............
          +#########..........@@@@@@@@@@@@@@@@@@@@@@@@@@@@@..............
          +########...........@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@..............
           #########..........@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@.............
           #########............@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@............
      ++#############.............@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@..........
     #################..............@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@..........
     ###################..............@@@@@@@@@@@@@@@@@@@@@@@@@@@@...........
      ####################..............@@@@@@@@@@@@@@@@@@@@@@@@.............
       ##+      ############..............@@@@@@@@@@@@@@@@@@@@..............
                 +############+..............@@@@@@@@@@@@@@@..............
                   +############+..............@@@@@@@@@@@..............
                     +#############..............@@@@@@@..............
                        +############...............................
                        +##############...........................
                        #########  ++++++.......................
                       #########           ..................
                        +######+              ............

    __________  ___    ______________    ___    _   ______     __  _____________
   / ____/ __ \/   |  / ____/_  __/ /   /   |  / | / / __ \   /  |/  / ____/ __ \
  / /   / /_/ / /| | / /_    / / / /   / /| | /  |/ / / / /  / /|_/ / /   / /_/ /
 / /___/ _, _/ ___ |/ __/   / / / /___/ ___ |/ /|  / /_/ /  / /  / / /___/ ____/
 \____/_/ |_/_/  |_/_/     /_/ /_____/_/  |_/_/ |_/_____/  /_/  /_/\____/_/

                    transparent MCP proxy for Craftland Studio
               batch  |  tool search  |  read cache  |  file tools
```

Bolak-balik dikit, konteks irit, semua tool tetap ada. W banget buat agen AI kamu :))

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)
[![Stars](https://img.shields.io/github/stars/RezaAbangkuy/CraftLand-MCP?color=FFB000)](https://github.com/RezaAbangkuy/CraftLand-MCP/stargazers)
[![Last commit](https://img.shields.io/github/last-commit/RezaAbangkuy/CraftLand-MCP?color=FFB000)](https://github.com/RezaAbangkuy/CraftLand-MCP/commits/main)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

[English](README.md) | **Bahasa Indonesia** | [Bahasa Melayu](docs/translations/README.ms.md) | [简体中文](docs/translations/README.zh-CN.md) | [日本語](docs/translations/README.ja.md) | [العربية](docs/translations/README.ar.md) | [Español](docs/translations/README.es.md) | [Français](docs/translations/README.fr.md) | [Deutsch](docs/translations/README.de.md) | [Português (BR)](docs/translations/README.pt-BR.md) | [Русский](docs/translations/README.ru.md)

</div>

---

CraftLand MCP duduk di tengah, antara agen AI kamu dan server MCP `craftland_studio`. Semua tool, resource, dan prompt-nya disalin apa adanya, lalu ditambah batching, pencarian tool, dan cache baca. Hasilnya agen nggak perlu bolak-balik terus dan konteksnya nggak cepat penuh.

```mermaid
flowchart LR
    A["Agen AI<br/>Claude Code, Codex, Cursor..."] -- stdio --> P["CraftLand MCP<br/>proxy"]
    P -- "URL atau command" --> C["Server MCP<br/>Craftland Studio"]
    P -.-> X["batch · cari tool<br/>cache baca · tool file"]
```

## Kenapa harus ini?

| Tanpa proxy | Dengan CraftLand MCP |
|---|---|
| Satu tool call, satu kali bolak-balik | `proxy_batch` jalanin sampai 50 call sekaligus dalam satu request |
| Agen harus muat 104 schema tool cuma buat nyari satu | `proxy_find_tools` nyari lewat kata kunci atau kategori |
| Lookup statis yang sama diulang terus | Cache baca yang jawab, berlaku lima menit |
| Edit script di disk berarti editor harus ditutup | `proxy_write_asset` edit langsung, editor tetap kebuka |
| Tool yang bisa ngerusak selalu kejangkau | `CRAFTLAND_DENY` sembunyiin dan blokir tool yang kamu daftarin |

## Mulai cepat

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Ganti `PORT` dengan port server MCP Craftland kamu. Buat Windows, client lain, dan setup berbasis command, lanjut ke [Instalasi](#instalasi).

## Daftar isi

- [Fitur](#fitur)
- [Status](#status)
- [Instalasi](#instalasi)
- [Tool](#tool)
- [FAQ](#faq)
- [Dokumentasi](#dokumentasi)
- [Pengembangan](#pengembangan)

## Fitur

### Semua tool ikut kebawa

- Semua tool, resource (`instructions://...`, `schema://...`), dan prompt disalin dari server Craftland asli pas start. Nggak ada yang ditulis manual, jadi kalau Craftland nambah atau ngubah tool, proxy ikut otomatis. Saat ini ada 104 tool, daftarnya di [docs/id/tools.md](docs/id/tools.md).
- `instructions` server dan notifikasi `list_changed` diteruskan, jadi client langsung refresh daftar tool sendiri.
- Kalau koneksi ke Craftland putus, proxy reconnect satu kali lalu ngulang panggilannya.
- Hasil diteruskan apa adanya, termasuk gambar dari `camera-screenshot` dan `ui-snapshot`.

### Lebih ngebut

- `proxy_batch` jalanin sampai 50 tool call dalam satu request, berurutan atau paralel. Berhenti di error pertama kecuali `stopOnError` diisi `false`.
- `proxy_find_tools` nyari katalog lewat kata kunci atau kategori, lalu ngasih nama, deskripsi singkat, dan argumen wajib. Agen nggak perlu lagi muat 104 schema sekaligus.
- Cache baca nyimpen lookup statis (`entity-type-schemas-get`, `component-schema-get`, semua `eca-list-*` / `eca-get-*`, `scene-map-list`, dan sejenisnya) selama lima menit. Tool yang kelihatan kayak operasi tulis langsung ngosongin cache.

### Edit file tanpa nutup Craftland

Isi `CRAFTLAND_PROJECT_DIR` dengan folder project kamu (yang ada `Assets/`-nya), dan proxy nambahin tiga tool file:

- `proxy_write_asset` ngedit aset teks, misalnya script ECA `.fcg`, langsung di disk selagi editor tetap kebuka. Urutannya: simpan salinan editor dulu, tulis file (versi lama di-backup), refresh aset di editor, lalu lapor apakah editor sudah ngelihat isi baru dan ada error baru atau nggak. Line ending yang sudah ada tetap dipertahankan.
- `proxy_restore_asset` balikin versi dari backup.
- `proxy_sync_assets` refresh sekaligus semua file di `Assets/` yang diubah pihak lain di disk (git pull, editor eksternal).

Penulisan dibatasi di `Assets/`. Backup masuk ke `.craftland-mcp/` di folder project, jadi tambahin ke `.gitignore`.

### Tetap kamu yang pegang kendali

- `CRAFTLAND_DENY` nyembunyiin dan ngeblokir tool yang kamu daftarin, misalnya `asset-delete`. Tool yang diblokir juga gagal di dalam `proxy_batch`.
- Timeout-nya panjang (default 10 menit) buat tool lambat kayak `game-build`.
- Log cuma ke stderr, jadi stream MCP di stdout aman.

Semua opsi ada di [Konfigurasi](docs/id/configuration.md).

## Status

Jujur dulu: proxy ini sudah dicakup tes otomatis yang jalan terhadap server upstream tiruan (mirror tool dan resource, penerusan call, deny list, cache, `proxy_batch`, `proxy_find_tools`, termasuk tool file). Tapi **belum** diverifikasi end to end di instalasi Craftland Studio sungguhan, soalnya cara server MCP Craftland diekspos (URL atau command) beda-beda tergantung setup. Nemu masalah di instalasi nyata? [Buka issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues), bantu banget :))

## Instalasi

### 1. Install

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git
cd CraftLand-MCP
npm install
```

Butuh Node.js 20 atau lebih baru.

### 2. Cari tahu cara client kamu nyalain Craftland

Buka config MCP client kamu, lalu lihat entry `craftland_studio` yang sudah ada. Isinya bakal berupa **URL** atau **command beserta argumen**. Proxy butuh info yang sama:

| Entry Craftland | Setting proxy |
|---|---|
| URL, misalnya `http://localhost:PORT/mcp` | `CRAFTLAND_MCP_URL` |
| command dan args | `CRAFTLAND_MCP_COMMAND` dan `CRAFTLAND_MCP_ARGS` |
| opsional: folder project kamu (ada `Assets/`-nya) | `CRAFTLAND_PROJECT_DIR` |

### 3. Daftarin proxy

Ganti entry `craftland_studio` yang asli dengan proxy ini. Kalau nggak diganti, tool-nya muncul dobel.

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

Di Windows pakai path kayak `C:/Users/kamu/CraftLand-MCP/src/index.js`.

### 4. Restart client

Pas start, proxy nyetak `proxying N tools` ke stderr. Suruh agen kamu manggil `proxy_find_tools` tanpa argumen buat lihat daftar kategori.

## Tool

Proxy nampilin semua tool Craftland plus tool miliknya sendiri.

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

**Ini gantiin server MCP Craftland?**
Nggak. Proxy cuma nyambung ke server itu lalu nampilin ulang isinya, jadi Craftland Studio tetap harus jalan dan bisa dijangkau. Yang diganti cuma entry di config client, biar tool-nya nggak muncul dobel.

**Proxy ini buka port jaringan?**
Nggak. Proxy ngobrol sama client lewat stdio doang dan nggak buka port sendiri. Detailnya di [kebijakan keamanan](SECURITY.md).

**Gimana kalau Craftland nambah atau ngubah tool?**
Santai, nggak perlu ngapa-ngapain. Tool ditemukan pas start, bukan ditulis manual, dan notifikasi `list_changed` diteruskan supaya client update sendiri.

**Bisa nggak aku cegah agen ngehapus aset?**
Bisa. Isi `CRAFTLAND_DENY=asset-delete` (pisahin pakai koma kalau tool-nya banyak). Tool yang diblokir hilang dari daftar tool dan juga gagal di dalam `proxy_batch`.

**Lognya ke mana?**
Ke stderr dengan awalan `[craftland-mcp]`, jadi nggak nyampur sama stream MCP di stdout.

## Dokumentasi

| Topik | Panduan |
|---|---|
| **Setup dan penggunaan** | [Konfigurasi](docs/id/configuration.md) · [Daftar tool](docs/id/tools.md) |
| **Proyek** | [Kontribusi](CONTRIBUTING.md) · [Kode Etik](CODE_OF_CONDUCT.md) · [Kebijakan keamanan](SECURITY.md) · [Changelog](CHANGELOG.md) |
| **Untuk agen AI** | [llms.txt](llms.txt): referensi ringkas yang hemat token |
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
assets/          logo ASCII
llms.txt         referensi ringkas untuk agen AI
```

Kontribusi sangat diterima, baca [CONTRIBUTING.md](CONTRIBUTING.md) dulu ya.

---

<div align="center">

[Laporkan masalah](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) · [Laporkan celah keamanan](SECURITY.md) · Lisensi MIT

</div>
