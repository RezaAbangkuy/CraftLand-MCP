<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/banner.svg" alt="CraftLand MCP: proxy MCP transparan untuk Craftland Studio" width="720"></a>

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](README.md) | **Bahasa Indonesia** | [Bahasa lain](docs/translations)

<br>

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/features.svg" alt="Mirror penuh, batch call, pencarian tool, edit file langsung, deny list, cache baca" width="860"></a>

</div>

---

CraftLand MCP duduk di tengah, antara agen AI kamu dan server MCP `craftland_studio`. Semua tool, resource, dan prompt-nya disalin apa adanya, lalu ditambah batching, pencarian tool, dan cache baca. Hasilnya agen nggak perlu bolak-balik terus dan konteksnya nggak cepat penuh.

> [!NOTE]
> Proyek komunitas. CraftLand MCP bukan produk resmi Garena, serta tidak berafiliasi dengan atau didukung oleh Garena.

<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/flow.svg" alt="Agen AI ke proxy CraftLand MCP lewat stdio, lalu ke server MCP Craftland Studio lewat URL atau command" width="860"></a>

</div>

## Contoh

Satu request `proxy_batch` jalanin tiga call, lalu `proxy_search_assets` nemuin satu baris di project. Output di bawah ini ilustrasi alurnya.

<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/demo.svg" alt="Ilustrasi: satu request proxy_batch jalanin tiga call, lalu proxy_search_assets nemuin satu baris" width="860"></a>

</div>

## Kenapa harus ini?

<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/compare.svg" alt="Jumlah round trip untuk 3, 10, 50, dan 100 call yang independen: langsung 3, 10, 50, 100; dengan CraftLand MCP 1, 1, 1, 2" width="860"></a>

</div>

| Kebutuhan | Langsung | Dengan CraftLand MCP | Tes otomatis |
|---|---|---|---|
| Beberapa call berurutan | Satu round trip per call | `proxy_batch` jalanin sampai 50 call dalam satu request | Ada |
| Nyari tool yang pas | Baca semua 104 schema tool | `proxy_find_tools` nyari lewat kata kunci atau kategori | Ada |
| Lookup statis yang berulang | Ditanyakan lagi tiap kali | Di-cache lima menit, dan tiap operasi tulis ngosongin cache | Ada |
| Edit script di disk | Editor harus ditutup dulu | `proxy_write_asset` simpan, backup, tulis, refresh, dan verifikasi selagi editor tetap kebuka | Ada |
| Tahu edit-an bikin rusak atau nggak | Baru ketahuan nanti di editor | `proxy_write_asset` langsung lapor apakah editor ngelihat isi baru dan nampilin error baru di editor kalau ada | Ada |
| Batalin edit yang salah | Berharap undo di editor cukup | Versi lama di-backup (50 terbaru disimpan) dan `proxy_restore_asset` balikin lagi | Ada |
| File berubah gara-gara `git pull` | Cari sendiri file mana yang berubah, lalu refresh satu-satu | `proxy_sync_assets` nemuin dan refresh semuanya dalam satu call | Ada |
| Nyari di mana sesuatu dipakai | Buka file satu per satu | `proxy_search_assets` ngasih nama file dan nomor baris dari pencarian teks | Belum |
| Nyari tahu kenapa game error | Baca seluruh console lalu cari filenya sendiri | `proxy_diagnose` build, baca console, gabungin pesan yang berulang, dan nunjukin baris source yang dimaksud tiap error | Ada |
| Tool yang bisa ngerusak | Selalu kejangkau | `CRAFTLAND_DENY` sembunyiin dan blokir tool yang kamu daftarin, termasuk di dalam `proxy_batch` | Ada |

"Ada" artinya perilakunya sudah dicakup tes otomatis yang jalan terhadap server Craftland tiruan.

### Dibanding AI Smith, AI bawaan Craftland Studio

Craftland Studio punya panel chat AI sendiri, namanya AI Smith, tempat kamu milih provider dan model dan bisa pakai MCP. CraftLand MCP bukan pengganti dia. Ini buat kamu yang mau nyetir Craftland dari agen kamu sendiri (Claude Code, Codex CLI, Cursor, dan client MCP lain), dengan lebih sedikit round trip dan beberapa jaring pengaman. Dua-duanya bisa jalan di project yang sama.

| | AI Smith (bawaan editor) | CraftLand MCP |
|---|---|---|
| Tempat kerja | Di panel chat dalam Craftland Studio | Di client MCP kamu sendiri, bareng kode dan tool kamu yang lain |
| AI yang dipakai | Provider dan model yang dipilih di panel | Apa pun yang dipakai agen kamu |
| Banyak call dalam satu request | Belum diverifikasi | Bisa: `proxy_batch`, sampai 50 |
| Backup sebelum edit, dan undo | Belum diverifikasi | Bisa: `proxy_write_asset` dan `proxy_restore_asset` |
| Cek error baru di editor setelah edit | Belum diverifikasi | Bisa: dilaporkan `proxy_write_asset` |
| Refresh file yang berubah gara-gara `git pull` | Belum diverifikasi | Bisa: `proxy_sync_assets` |
| Blokir tool kayak `asset-delete` | Belum diverifikasi | Bisa: `CRAFTLAND_DENY`, termasuk di dalam `proxy_batch` |
| Setup | Nggak ada yang perlu dipasang di luar editor | Node.js 20 atau lebih baru, plus daftarin proxy di client kamu |

"Belum diverifikasi" artinya kami nggak bisa memastikannya dari editor atau dokumentasi publik, bukan berarti AI Smith nggak punya. Dicek pada Desember 2026 dan Craftland bisa berubah, jadi lihat sendiri di editor sebelum memutuskan. Jujurnya begini: AI Smith nggak butuh setup, dan CraftLand MCP layak di-setup kalau kamu memang sudah kerja pakai agen eksternal atau mau jaring pengaman di atas.

### Worth it nggak?

Tergantung seberapa banyak call yang dibuat agen kamu per tugas. Makin banyak yang dibutuhkan, makin kerasa manfaatnya: import model, refresh, list, lalu edit script jadi satu batch, bukan beberapa kali bolak-balik, dan lookup yang berulang dijawab dari cache.

Kalau agen kamu cuma bikin beberapa call tunggal per sesi, selisihnya kecil, dan proxy nambah satu proses lagi serta sampai tujuh tool tambahan (3 tool proxy, 4 tool file). Chart di atas menghitung round trip berdasarkan desainnya. Angka latency dan hemat token belum dipublikasikan karena belum diukur di instalasi Craftland Studio sungguhan.

## Mulai cepat

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Ganti `PORT` dengan port server MCP Craftland kamu. Buat Windows, client lain, dan setup berbasis command, lanjut ke [Instalasi](#instalasi).

## Fitur

**Semua tool ikut kebawa.** Semua tool, resource (`instructions://...`, `schema://...`), dan prompt disalin dari server Craftland asli pas start. Saat ini ada 104 tool, daftarnya di [docs/id/tools.md](docs/id/tools.md). Nggak ada yang ditulis manual, jadi kalau Craftland nambah atau ngubah tool, proxy ikut otomatis. `instructions` server dan notifikasi `list_changed` diteruskan, hasil diteruskan apa adanya (termasuk gambar dari `camera-screenshot` dan `ui-snapshot`), dan kalau koneksi ke Craftland putus, proxy reconnect satu kali lalu ngulang panggilannya.

**Lebih sedikit bolak-balik.** `proxy_batch` jalanin sampai 50 tool call dalam satu request, berurutan atau paralel. Berurutan berarti berhenti di error pertama kecuali `stopOnError` diisi `false`. `proxy_find_tools` nyari katalog lewat kata kunci atau kategori, lalu ngasih nama, deskripsi singkat, dan argumen wajib, jadi agen nggak perlu muat 104 schema sekaligus. Lookup statis (`entity-type-schemas-get`, `component-schema-get`, semua `eca-list-*` dan `eca-get-*`, `scene-map-list`, dan sejenisnya) disimpan lima menit, dan tool yang kelihatan kayak operasi tulis langsung ngosongin cache.

**Edit file tanpa nutup Craftland.** Isi `CRAFTLAND_PROJECT_DIR` dengan folder project kamu (yang ada `Assets/`-nya), dan proxy nambahin empat tool file:

| Tool | Fungsinya |
|---|---|
| `proxy_write_asset` | Ngedit aset teks, misalnya script ECA `.fcg`, langsung di disk selagi editor tetap kebuka: simpan salinan editor, backup versi lama, tulis file, refresh aset di editor, lalu lapor apakah editor sudah ngelihat isi baru dan ada error baru atau nggak. Line ending yang sudah ada dipertahankan |
| `proxy_restore_asset` | Balikin versi dari backup |
| `proxy_sync_assets` | Refresh sekaligus semua file di `Assets/` yang diubah pihak lain di disk, misalnya lewat `git pull` |
| `proxy_search_assets` | Nyari teks di file dalam `Assets/` dan ngasih nama file serta nomor baris |

Penulisan dibatasi di `Assets/`. Backup masuk ke `.craftland-mcp/` di folder project, jadi tambahin ke `.gitignore`.

**Nemuin yang rusak.** `proxy_diagnose` bisa jalanin `game-build`, lalu baca console editor, gabungin pesan yang berulang, dan buat tiap error yang nyebut file di `Assets/` plus nomor baris, nampilin source di sekitar baris itu. Bisa sekalian ambil screenshot tampilan editor. Tool ini nggak mainin game, karena server MCP Craftland belum punya tool playtest: kamu main map-nya dulu, terus agen manggil `proxy_diagnose`, benerin file pakai `proxy_write_asset`, lalu panggil lagi dengan `build` buat ngecek.

**Kamu yang pegang kendali.** `CRAFTLAND_DENY` nyembunyiin dan ngeblokir tool yang kamu daftarin, misalnya `asset-delete`, termasuk di dalam `proxy_batch`. Timeout default-nya 10 menit supaya tool lambat kayak `game-build` bisa selesai. Log cuma ke stderr, jadi stream MCP di stdout aman. Semua opsi ada di [Konfigurasi](docs/id/configuration.md).

## Status

> [!IMPORTANT]
> Proxy ini sudah dicakup tes otomatis yang jalan terhadap server upstream tiruan: mirror tool dan resource, penerusan call, deny list, cache, `proxy_batch`, `proxy_find_tools`, `proxy_diagnose`, dan tool file (`proxy_search_assets` belum punya tes di suite).
>
> Tapi proxy ini **belum** diverifikasi end to end di instalasi Craftland Studio sungguhan, soalnya cara server MCP Craftland diekspos (URL atau command) beda-beda tergantung setup. Nemu masalah di instalasi nyata? [Buka issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues), boleh pakai Bahasa Indonesia atau Inggris. Hasil dari instalasi sungguhan adalah bantuan yang paling berguna sekarang.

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

## Cek setup

Jalanin `doctor` pakai environment variable yang sama kayak di config client. Yang dicek: versi Node, koneksi ke Craftland, deny list, dan folder project. Kalau ada yang salah, exit code-nya 1.

```bash
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npm run doctor
```

Di Windows PowerShell, isi dulu `$env:CRAFTLAND_MCP_URL="http://localhost:PORT/mcp"`, baru `npm run doctor`. Tanpa clone: `npx github:RezaAbangkuy/CraftLand-MCP doctor`.

## Tool

Proxy nampilin semua tool Craftland (**104**) plus **3** tool proxy dan **4** tool file. Daftar lengkap beserta deskripsinya ada di [docs/id/tools.md](docs/id/tools.md).

<details>
<summary><b>Lihat jumlah tool per kategori</b></summary>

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
| Tool proxy: `proxy_batch`, `proxy_find_tools`, `proxy_diagnose` | 3 |
| Tool file, hanya dengan `CRAFTLAND_PROJECT_DIR`: `proxy_write_asset`, `proxy_restore_asset`, `proxy_sync_assets`, `proxy_search_assets` | 4 |

</details>

<details>
<summary><b>Contoh panggilan <code>proxy_batch</code></b></summary>

```json
{
  "calls": [
    { "name": "asset-import", "arguments": { "sourcePaths": ["C:\\Downloads\\hero.fbx"], "directoryPath": "Assets/Models" } },
    { "name": "asset-refresh", "arguments": { "targets": ["Assets/Models"] } },
    { "name": "asset-list", "arguments": { "assetType": "mesh" } }
  ]
}
```

</details>

## FAQ

<details>
<summary><b>Ini gantiin server MCP Craftland?</b></summary>

Nggak. Proxy cuma nyambung ke server itu lalu nampilin ulang isinya, jadi Craftland Studio tetap harus jalan dan bisa dijangkau. Yang diganti cuma entry di config client, biar tool-nya nggak muncul dobel.

</details>

<details>
<summary><b>Bisa dipakai di client apa aja?</b></summary>

Client MCP apa pun yang bisa menjalankan server stdio: Claude Code, Codex CLI, Cursor, Claude Desktop, dan lainnya. Contoh config tiap client ada di [Instalasi](#instalasi).

</details>

<details>
<summary><b>Proxy ini buka port jaringan?</b></summary>

Nggak. Proxy ngobrol sama client lewat stdio doang dan nggak buka port sendiri. Detailnya di [kebijakan keamanan](SECURITY.md).

</details>

<details>
<summary><b>Gimana kalau Craftland nambah atau ngubah tool?</b></summary>

Santai, nggak perlu ngapa-ngapain. Tool ditemukan pas start, bukan ditulis manual, dan notifikasi `list_changed` diteruskan supaya client update sendiri.

</details>

<details>
<summary><b>Agen bisa edit script selagi Craftland Studio kebuka?</b></summary>

Bisa. Isi `CRAFTLAND_PROJECT_DIR`, lalu pakai `proxy_write_asset`. Tool ini nyimpan salinan editor dulu, backup file lama, nulis file baru, refresh di editor, lalu lapor apakah editor ngelihat isi baru dan ada error baru atau nggak. Penulisan dibatasi di `Assets/`. Tanpa `CRAFTLAND_PROJECT_DIR`, tool file nggak ditampilkan sama sekali.

</details>

<details>
<summary><b>Bisa batalin edit yang salah?</b></summary>

Bisa. Sebelum tiap edit file yang sudah ada, versi lamanya disimpan di `.craftland-mcp/backups/` (50 terbaru disimpan). `proxy_restore_asset` balikin versi terbaru, atau versi yang kamu pilih, dan dengan `list` dia cuma nampilin versi yang ada. Kalau agen mengirim `backup: false`, edit itu nggak punya backup.

</details>

<details>
<summary><b>File berubah di luar editor (misalnya `git pull`). Gimana editor tahu?</b></summary>

Panggil `proxy_sync_assets`. Tool ini nemuin file di `Assets/` yang berubah di disk sejak sync terakhir dan me-refresh semuanya dalam satu call. Pakai `dryRun` kalau cuma mau lihat daftarnya.

</details>

<details>
<summary><b>Agen bisa playtest game-nya?</b></summary>

Belum. Server MCP Craftland belum punya tool buat mulai sesi main atau ngirim input, jadi proxy juga nggak bisa nambahin. Yang bisa: kamu main map-nya, terus agen manggil `proxy_diagnose` buat baca error-nya, lihat baris source yang ditunjuk, benerin file-nya, lalu build lagi buat ngecek. Kalau nanti Craftland nambah tool playtest, proxy otomatis ikut nge-mirror.

</details>

<details>
<summary><b>Bisa nggak aku cegah agen ngehapus aset?</b></summary>

Bisa. Isi `CRAFTLAND_DENY=asset-delete` (pisahin pakai koma kalau tool-nya banyak). Tool yang diblokir hilang dari daftar tool dan juga gagal di dalam `proxy_batch`.

</details>

<details>
<summary><b>Lognya ke mana?</b></summary>

Ke stderr dengan awalan `[craftland-mcp]`, jadi nggak nyampur sama stream MCP di stdout.

</details>

<details>
<summary><b>Boleh nggak aku fork atau bikin turunannya?</b></summary>

Boleh banget, itu memang tujuan lisensi Apache 2.0: dipakai, diubah, dibagikan, termasuk untuk komersial, selama tidak disalahgunakan. Syarat yang paling penting di sini adalah kredit. Sertakan file `LICENSE` dan `NOTICE` serta catatan hak cipta dan pembuat (RezaResduy) di header source pada setiap salinan atau turunan, dan tandai file yang kamu ubah.

</details>

<details>
<summary><b>Boleh nggak kredit pembuatnya disembunyiin?</b></summary>

Kredit yang tampil saat proxy jalan, boleh. Secara default CraftLand MCP nampilin satu baris kredit di log startup, satu baris di akhir `doctor`, dan catatan singkat di deskripsi setiap tool `proxy_*`. Isi `CRAFTLAND_CREDIT=off` untuk menyembunyikan ketiganya. Kredit ini tidak pernah ditambahkan ke hasil tool Craftland.

Yang tetap ada, karena Apache 2.0 mewajibkannya ikut di setiap salinan: file `LICENSE` dan `NOTICE` serta catatan di header source. Menyembunyikan kredit saat jalan tidak menghapusnya, dan menghapusnya dari salinan yang kamu bagikan tidak diperbolehkan.

</details>

## Dokumentasi

| Topik | Panduan |
|---|---|
| **Setup dan penggunaan** | [Konfigurasi](docs/id/configuration.md) · [Daftar tool](docs/id/tools.md) |
| **Proyek** | [Kontribusi](CONTRIBUTING.md) · [Kode Etik](CODE_OF_CONDUCT.md) · [Kebijakan keamanan](SECURITY.md) · [Changelog](CHANGELOG.md) · [Lisensi](LICENSE) · [Notice](NOTICE) |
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
src/files.js     tool file: tulis, restore, sync, dan cari aset
src/diagnose.js  proxy_diagnose: build, baca console, petakan error ke baris source
src/doctor.js    pengecekan setup buat perintah doctor
src/brand.js     kredit pembuat: log startup, doctor, dan deskripsi tool proxy_* (CRAFTLAND_CREDIT=off menyembunyikannya)
test/            server upstream tiruan dan tes end-to-end proxy
docs/            konfigurasi dan katalog tool (Inggris dan Indonesia), terjemahan singkat
assets/          banner, kartu fitur, diagram, grafik perbandingan, demo, dan logo teks versi lama
llms.txt         referensi ringkas untuk agen AI
```

Kontribusi sangat diterima, baca [CONTRIBUTING.md](CONTRIBUTING.md) dulu ya.

## Dibuat oleh komunitas

CraftLand MCP dibuat oleh **RezaResduy** ([@RezaAbangkuy](https://github.com/RezaAbangkuy)) dan dikerjakan sepenuh hati bersama komunitas Craftland Indonesia, untuk para kreator Craftland di mana pun. Terima kasih sudah mampir, dan terima kasih sudah memakainya.

Isi kerjanya:

- Test suite otomatis yang menjalankan proxy sungguhan terhadap server Craftland tiruan. Cakupannya: mirror, penerusan call, deny list, cache, batching, pencarian tool, diagnosis console, tool file, path yang tidak aman, dan start lewat symlink seperti cara npm memasang bin.
- `doctor`, pengecekan setup yang exit code-nya 1 kalau ada yang salah.
- Dokumentasi dalam bahasa Inggris dan Indonesia, plus README singkat dalam sembilan bahasa lain.
- `llms.txt`, supaya agen bisa baca referensi ringkas, bukan seluruh repositori.

Proyek ini terus tumbuh lewat issue, tes di instalasi sungguhan, dan pull request. Dari Indonesia atau dari mana pun, silakan gabung.

---

Lisensi Apache 2.0. Dibuat oleh RezaResduy: tolong sertakan file [LICENSE](LICENSE) dan [NOTICE](NOTICE) di setiap salinan dan fork. [Laporkan masalah](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) · [Laporkan celah keamanan](SECURITY.md)
