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

## Apa itu Craftland?

Craftland adalah platform kreator dari Garena untuk [Free Fire](https://ffcraftland.garena.com): pemain membuat map dan mode game sendiri, membagikannya ke komunitas, lalu memainkannya bareng teman. Map buatan Craftland bisa dimainkan di Free Fire dan Free Fire MAX. Yang dibuat adalah map dan mode game (scene, UI, aturan, dan script) yang jalan di dalam Free Fire, bukan aplikasi mandiri.

Ada dua editor:

- **Craftland Mobile**: editor map di dalam Free Fire MAX. Membuat map di HP hanya bisa di Free Fire MAX.
- **Craftland Studio PC**: editor desktop. Kamu bikin map custom dari template, scene custom, UI custom, dan resource game lain, dan bisa menambah script buat logika yang lebih rumit. CraftLand MCP dibuat untuk editor ini.

**Website resmi: <https://ffcraftland.garena.com>** (tutorial, user manual Craftland Studio PC, patch notes, galeri kreator, dan toolbox).

## Contoh

Satu request `CraftLand_batch` jalanin tiga call, lalu `CraftLand_search_assets` nemuin satu baris di project. Output di bawah ini ilustrasi alurnya.

<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/demo.svg" alt="Ilustrasi: satu request CraftLand_batch jalanin tiga call, lalu CraftLand_search_assets nemuin satu baris" width="860"></a>

</div>

## Kenapa harus ini?

<div align="center">

<a href="https://github.com/RezaAbangkuy/CraftLand-MCP"><img src="assets/compare.svg" alt="Jumlah round trip untuk 3, 10, 50, dan 100 call yang independen: langsung 3, 10, 50, 100; dengan CraftLand MCP 1, 1, 1, 2" width="860"></a>

</div>

| Kebutuhan | Langsung | Dengan CraftLand MCP | Tes otomatis |
|---|---|---|---|
| Beberapa call berurutan | Satu round trip per call | `CraftLand_batch` jalanin sampai 50 call dalam satu request | Ada |
| Nyari tool yang pas | Baca semua 104 schema tool | `CraftLand_find_tools` nyari lewat kata kunci atau kategori | Ada |
| Lookup statis yang berulang | Ditanyakan lagi tiap kali | Di-cache lima menit, dan tiap operasi tulis ngosongin cache | Ada |
| Edit script di disk | Editor harus ditutup dulu | `CraftLand_write_asset` simpan, backup, tulis, refresh, dan verifikasi selagi editor tetap kebuka | Ada |
| Tahu edit-an bikin rusak atau nggak | Baru ketahuan nanti di editor | `CraftLand_write_asset` langsung lapor apakah editor ngelihat isi baru dan nampilin error baru di editor kalau ada | Ada |
| Batalin edit yang salah | Berharap undo di editor cukup | Versi lama di-backup (50 terbaru disimpan) dan `CraftLand_restore_asset` balikin lagi | Ada |
| File berubah gara-gara `git pull` | Cari sendiri file mana yang berubah, lalu refresh satu-satu | `CraftLand_sync_assets` nemuin dan refresh semuanya dalam satu call | Ada |
| Nyari di mana sesuatu dipakai | Buka file satu per satu | `CraftLand_search_assets` ngasih nama file dan nomor baris dari pencarian teks | Ada |
| Nyari tahu kenapa game error | Baca seluruh console lalu cari filenya sendiri | `CraftLand_diagnose` build, baca console, gabungin pesan yang berulang, dan nunjukin baris source yang dimaksud tiap error | Ada |
| Tool yang bisa ngerusak | Selalu kejangkau | `CRAFTLAND_DENY` sembunyiin dan blokir tool yang kamu daftarin, termasuk di dalam `CraftLand_batch` | Ada |

"Ada" artinya perilakunya sudah dicakup tes otomatis yang jalan terhadap server Craftland tiruan.

### Dibanding AI Smith, AI bawaan Craftland Studio

Craftland Studio punya panel chat AI sendiri, namanya AI Smith, tempat kamu milih provider dan model dan bisa pakai MCP. CraftLand MCP bukan pengganti dia. Ini buat kamu yang mau nyetir Craftland dari agen kamu sendiri (Claude Code, Codex CLI, Cursor, dan client MCP lain), dengan lebih sedikit round trip dan beberapa jaring pengaman. Dua-duanya bisa jalan di project yang sama.

| | AI Smith (bawaan editor) | CraftLand MCP |
|---|---|---|
| Tempat kerja | Di panel chat dalam Craftland Studio | Di client MCP kamu sendiri, bareng kode dan tool kamu yang lain |
| AI yang dipakai | Provider dan model yang dipilih di panel | Apa pun yang dipakai agen kamu |
| Banyak call dalam satu request | Belum diverifikasi | Bisa: `CraftLand_batch`, sampai 50 |
| Backup sebelum edit, dan undo | Belum diverifikasi | Bisa: `CraftLand_write_asset` dan `CraftLand_restore_asset` |
| Cek error baru di editor setelah edit | Belum diverifikasi | Bisa: dilaporkan `CraftLand_write_asset` |
| Refresh file yang berubah gara-gara `git pull` | Belum diverifikasi | Bisa: `CraftLand_sync_assets` |
| Blokir tool kayak `asset-delete` | Belum diverifikasi | Bisa: `CRAFTLAND_DENY`, termasuk di dalam `CraftLand_batch` |
| Setup | Nggak ada yang perlu dipasang di luar editor | Node.js 20 atau lebih baru, plus daftarin proxy di client kamu |

"Belum diverifikasi" artinya kami nggak bisa memastikannya dari editor atau dokumentasi publik, bukan berarti AI Smith nggak punya. Dicek pada Desember 2026 dan Craftland bisa berubah, jadi lihat sendiri di editor sebelum memutuskan. Jujurnya begini: AI Smith nggak butuh setup, dan CraftLand MCP layak di-setup kalau kamu memang sudah kerja pakai agen eksternal atau mau jaring pengaman di atas.

### Worth it nggak?

Tergantung seberapa banyak call yang dibuat agen kamu per tugas. Makin banyak yang dibutuhkan, makin kerasa manfaatnya: import model, refresh, list, lalu edit script jadi satu batch, bukan beberapa kali bolak-balik, dan lookup yang berulang dijawab dari cache.

Kalau agen kamu cuma bikin beberapa call tunggal per sesi, selisihnya kecil, dan proxy nambah satu proses lagi serta sampai tujuh tool tambahan (3 tool proxy, 4 tool file). Chart di atas menghitung round trip berdasarkan desainnya. Angka latency dan hemat token belum dipublikasikan karena belum diukur di instalasi Craftland Studio sungguhan.

## Mulai cepat

Butuh Node.js 20 atau lebih baru dan git. Nggak perlu clone, nggak perlu `npm install`. Ganti `PORT` dengan port server MCP Craftland kamu.

```bash
# 1. Cek koneksi (sekalian ngisi cache npx, jadi start pertama di client kamu cepat)
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. Daftarin ke client (contoh Claude Code)
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Bukan pakai Claude Code? Di [Instalasi](#instalasi) ada config siap copy-paste buat Codex, Gemini CLI, Qwen Code, OpenCode, Cursor, VS Code, Cline, Roo Code, Kilo Code, Continue, Windsurf, Zed, Antigravity, dan Claude Desktop, plus catatan buat Windows, Linux, macOS, WSL, dan 9Router.

### Suruh AI kamu yang masangin

Males edit file config sendiri? Paste salah satu prompt ini ke agen AI kamu (Claude Code, Codex, Cursor, ...), biar dia yang ngerjain setup-nya. Kedua prompt sudah lengkap, nggak perlu penjelasan tambahan.

**Di PC** (setup biasa, lewat stdio):

```text
Pasangin proxy CraftLand MCP (https://github.com/RezaAbangkuy/CraftLand-MCP) di client ini.
Latar belakang: Craftland Studio adalah editor map PC dari Garena untuk Free Fire (https://ffcraftland.garena.com).
Proxy ini duduk di antara kamu dan server MCP craftland_studio, dan menyalin semua tool-nya.
Butuh Node.js 20 atau lebih baru. Ikuti bagian "Install (for AI agents)" di
https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
Cari dulu entry craftland_studio yang sudah ada (URL, atau command beserta args-nya). Tanya aku kalau
nggak ketemu, dan jangan nebak port. Tanya aku apakah mau tool file (CRAFTLAND_PROJECT_DIR).
Ganti entry itu saja (jangan sentuh MCP server lain punyaku), isi CRAFTLAND_DENY dengan
asset-delete,fc-asset-registration-remove kecuali aku bilang lain, lalu jalankan
`npx -y github:RezaAbangkuy/CraftLand-MCP doctor` dengan variabel yang sama dan kasih tahu hasilnya.
Jangan pernah mencetak token atau rahasia dari config-ku.
```

**Buat HP** (mode remote: proxy tetap jalan di PC, HP nyambung pakai URL dan token):

```text
Siapkan mode remote CraftLand MCP di PC ini supaya aku bisa pakai Craftland Studio dari HP.
Proyek: https://github.com/RezaAbangkuy/CraftLand-MCP (panduan: docs/id/remote.md di repo itu).
Craftland Studio adalah editor map PC dari Garena untuk Free Fire (https://ffcraftland.garena.com).
Kerjakan berurutan:
1. Cek `node -v` minimal 20. Cari tahu cara client-ku menyalakan craftland_studio (URL atau command).
   Tanya aku kalau nggak ketemu, dan jangan nebak port.
2. Buat token acak minimal 24 karakter. Simpan hanya di environment proses yang kamu jalankan.
   Jangan tulis ke file, repo git, atau config kecuali aku minta.
3. Isi CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove (tanya aku kalau mau blokir tool lain).
4. Jalankan `npx -y -p github:RezaAbangkuy/CraftLand-MCP craftland-mcp-remote` di latar belakang dengan
   CRAFTLAND_REMOTE_TOKEN terisi. Pakai host default 127.0.0.1 dan jangan pernah 0.0.0.0.
   Cek http://127.0.0.1:8787/healthz menjawab {"ok":true}.
5. Tanya aku sebelum memasang apa pun. Lalu buka tunnel HTTPS ke http://127.0.0.1:8787
   (Cloudflare quick tunnel: `cloudflared tunnel --url http://127.0.0.1:8787`, atau Tailscale)
   dan cek https://<alamat-tunnel>/healthz juga menjawab di alamat itu.
6. Kasih aku URL connector https://<alamat-tunnel>/mcp?token=<token> dan suruh aku menambahkannya di HP
   sebagai custom connector di aplikasi Claude (Settings, Connectors, Add custom connector).
   Ingatkan bahwa URL itu rahasia, dan beri tahu cara mematikan semuanya (Ctrl+C) dan mengganti token.
```

HP tidak perlu memasang apa pun: ia cuma nyambung ke URL. Langkah manual dan catatan keamanannya ada di [Pakai dari HP](docs/id/remote.md).

## Fitur

**Semua tool ikut kebawa.** Semua tool, resource (`instructions://...`, `schema://...`), dan prompt disalin dari server Craftland asli pas start. Saat ini ada 104 tool, daftarnya di [docs/id/tools.md](docs/id/tools.md). Nggak ada yang ditulis manual, jadi kalau Craftland nambah atau ngubah tool, proxy ikut otomatis. `instructions` server dan notifikasi `list_changed` diteruskan, hasil diteruskan apa adanya (termasuk gambar dari `camera-screenshot` dan `ui-snapshot`), dan kalau koneksi ke Craftland putus, proxy reconnect satu kali lalu ngulang panggilannya.

**Lebih sedikit bolak-balik.** `CraftLand_batch` jalanin sampai 50 tool call dalam satu request, berurutan atau paralel. Berurutan berarti berhenti di error pertama kecuali `stopOnError` diisi `false`. `CraftLand_find_tools` nyari katalog lewat kata kunci atau kategori, lalu ngasih nama, deskripsi singkat, dan argumen wajib, jadi agen nggak perlu muat 104 schema sekaligus. Lookup statis (`entity-type-schemas-get`, `component-schema-get`, semua `eca-list-*` dan `eca-get-*`, `scene-map-list`, dan sejenisnya) disimpan lima menit, dan tool yang kelihatan kayak operasi tulis langsung ngosongin cache.

**Edit file tanpa nutup Craftland.** Isi `CRAFTLAND_PROJECT_DIR` dengan folder project kamu (yang ada `Assets/`-nya), dan proxy nambahin empat tool file:

| Tool | Fungsinya |
|---|---|
| `CraftLand_write_asset` | Ngedit aset teks, misalnya script ECA `.fcg`, langsung di disk selagi editor tetap kebuka: simpan salinan editor, backup versi lama, tulis file, refresh aset di editor, lalu lapor apakah editor sudah ngelihat isi baru dan ada error baru atau nggak. Line ending yang sudah ada dipertahankan |
| `CraftLand_restore_asset` | Balikin versi dari backup |
| `CraftLand_sync_assets` | Refresh sekaligus semua file di `Assets/` yang diubah pihak lain di disk, misalnya lewat `git pull` |
| `CraftLand_search_assets` | Nyari file di `Assets/` lewat nama atau ekstensi, atau teks di dalamnya, di satu atau banyak project |

Penulisan dibatasi di `Assets/`. Backup masuk ke `.craftland-mcp/` di folder project, jadi tambahin ke `.gitignore`.

**Nemuin yang rusak.** `CraftLand_diagnose` bisa jalanin `game-build`, lalu baca console editor, gabungin pesan yang berulang, dan buat tiap error yang nyebut file di `Assets/` plus nomor baris, nampilin source di sekitar baris itu. Bisa sekalian ambil screenshot tampilan editor. Tool ini nggak mainin game, karena server MCP Craftland belum punya tool playtest: kamu main map-nya dulu, terus agen manggil `CraftLand_diagnose`, benerin file pakai `CraftLand_write_asset`, lalu panggil lagi dengan `build` buat ngecek.

**Jalan dari HP.** Program opsional `craftland-mcp-remote` menyajikan proxy lewat HTTPS (via tunnel) dengan token akses, jadi HP bisa nyambung ke Craftland Studio di PC kamu. Mati secara default. Lihat [Pakai dari HP](docs/id/remote.md).

**Kamu yang pegang kendali.** `CRAFTLAND_DENY` nyembunyiin dan ngeblokir tool yang kamu daftarin, misalnya `asset-delete`, termasuk di dalam `CraftLand_batch`. Timeout default-nya 10 menit supaya tool lambat kayak `game-build` bisa selesai. Log cuma ke stderr, jadi stream MCP di stdout aman. Semua opsi ada di [Konfigurasi](docs/id/configuration.md).

## Status

> [!IMPORTANT]
> Proxy ini sudah dicakup tes otomatis yang jalan terhadap server upstream tiruan: mirror tool dan resource, penerusan call, deny list, cache, `CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose`, dan tool file (termasuk `CraftLand_search_assets`).
>
> Tapi proxy ini **belum** diverifikasi end to end di instalasi Craftland Studio sungguhan, soalnya cara server MCP Craftland diekspos (URL atau command) beda-beda tergantung setup. Nemu masalah di instalasi nyata? [Buka issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues), boleh pakai Bahasa Indonesia atau Inggris. Hasil dari instalasi sungguhan adalah bantuan yang paling berguna sekarang.

## Instalasi

Tiga langkah: pilih cara jalanin proxy, cari tahu cara client kamu nyambung ke Craftland, lalu daftarin proxy ke client. Butuh Node.js 20 atau lebih baru. Git dibutuhkan buat install `github:` dan buat clone.

### 1. Pilih cara jalanin

| | Caranya | Cocok buat |
|---|---|---|
| **A. npx (disarankan)** | `npx -y github:RezaAbangkuy/CraftLand-MCP` | Nggak perlu clone atau install apa-apa. Start pertama download paketnya (sekitar 10 detik), start berikutnya pakai cache npx. |
| **B. Install global** | `npm install -g github:RezaAbangkuy/CraftLand-MCP`, lalu jalanin `craftland-mcp` | Start cepat terus. Update dengan jalanin perintah yang sama lagi. |
| **C. Clone** | `git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git`, lalu `cd CraftLand-MCP && npm install`, lalu jalanin `node /path/absolut/ke/CraftLand-MCP/src/index.js` | Development, pemakaian offline, atau client yang nggak bisa jalanin `npx` (sering kejadian dengan nvm di Linux dan macOS, lihat [Windows, Linux, macOS, dan WSL](#windows-linux-macos-dan-wsl)). |

Contoh di bawah pakai **A**. Buat **B** ganti `npx -y github:RezaAbangkuy/CraftLand-MCP` dengan `craftland-mcp`. Buat **C** pakai `node` sebagai command dan path ke `src/index.js` sebagai argumennya.

### 2. Cari tahu cara client kamu nyalain Craftland

Buka config MCP client kamu, lalu lihat entry `craftland_studio` yang sudah ada. Isinya bakal berupa **URL** atau **command beserta argumen**. Proxy butuh info yang sama:

| Entry Craftland | Setting proxy |
|---|---|
| URL, misalnya `http://localhost:PORT/mcp` | `CRAFTLAND_MCP_URL` |
| command dan args | `CRAFTLAND_MCP_COMMAND` dan `CRAFTLAND_MCP_ARGS` |
| opsional: folder project kamu (ada `Assets/`-nya) | `CRAFTLAND_PROJECT_DIR` |

Berguna juga: `CRAFTLAND_DENY=asset-delete` buat ngeblokir hapus aset. Semua opsi ada di [Konfigurasi](docs/id/configuration.md).

Isi ini di blok `env` client (atau flag `-e`), bukan di shell kamu, karena yang nyalain proxy itu client.

### 3. Daftarin proxy ke client

Ganti entry `craftland_studio` yang asli dengan proxy ini. Kalau nggak diganti, tool-nya muncul dobel. Klik client kamu buat lihat config-nya. `~` artinya folder home kamu (di Windows `C:\Users\kamu`).

#### Agen terminal

<details>
<summary><b>Claude Code</b></summary>

```bash
claude mcp add craftland --scope user \
  -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp \
  -e CRAFTLAND_PROJECT_DIR=/path/ke/project/kamu \
  -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

`--scope user` bikin proxy tersedia di semua folder. Hapus kalau mau buat project yang lagi dibuka aja. Di Windows taruh `cmd /c` sebelum `npx`: `-- cmd /c npx -y github:RezaAbangkuy/CraftLand-MCP`.

Mau dibagi ke tim? Taruh di `.mcp.json` di root project:

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Cek pakai `claude mcp list`, atau `/mcp` di dalam Claude Code.

</details>

<details>
<summary><b>Codex CLI</b> (<code>~/.codex/config.toml</code>)</summary>

```bash
codex mcp add craftland --env CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Atau edit filenya sendiri:

```toml
[mcp_servers.craftland]
command = "npx"
args = ["-y", "github:RezaAbangkuy/CraftLand-MCP"]
env = { CRAFTLAND_MCP_URL = "http://localhost:PORT/mcp" }
```

Di Windows pakai `command = "cmd"` dan `args = ["/c", "npx", "-y", "github:RezaAbangkuy/CraftLand-MCP"]`.

</details>

<details>
<summary><b>Gemini CLI</b> (<code>~/.gemini/settings.json</code>) dan <b>Qwen Code</b> (<code>~/.qwen/settings.json</code>)</summary>

Bentuknya sama. Tambahin ini ke file settings punya salah satunya yang kamu pakai (project juga bisa punya `.gemini/settings.json` atau `.qwen/settings.json` sendiri):

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Cek pakai `/mcp` di dalam CLI-nya.

</details>

<details>
<summary><b>OpenCode</b> (<code>opencode.json</code> di project, atau <code>~/.config/opencode/opencode.json</code>)</summary>

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "craftland": {
      "type": "local",
      "command": ["npx", "-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "enabled": true,
      "environment": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Di OpenCode, `command` itu satu array (program dan argumen jadi satu) dan variabelnya masuk ke `environment`. Dokumen OpenCode yang lebih baru nampilin entry yang sama di bawah `mcp.servers`; kalau `mcp.craftland` nggak kebaca, ikutin dokumen versi kamu.

</details>

#### Editor dan ekstensi

<details>
<summary><b>Cursor</b> (<code>~/.cursor/mcp.json</code>, atau <code>.cursor/mcp.json</code> di project)</summary>

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Lalu buka Cursor Settings, MCP, dan nyalain `craftland`.

</details>

<details>
<summary><b>VS Code dengan GitHub Copilot</b> (<code>.vscode/mcp.json</code>)</summary>

VS Code pakai `servers`, bukan `mcpServers`:

```json
{
  "servers": {
    "craftland": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Buat semua project sekaligus, jalanin **MCP: Open User Configuration** dari Command Palette dan taruh entry yang sama di situ. Pakai Copilot Chat dalam mode Agent.

</details>

<details>
<summary><b>Cline, Roo Code, dan Kilo Code</b> (ekstensi VS Code)</summary>

Buka panel ekstensinya, klik ikon MCP Servers, lalu pilih opsi buat edit setting MCP (di Cline: Configure, lalu **Configure MCP Servers**; di Roo Code: **Edit Global MCP** atau **Edit Project MCP**; Kilo Code alurnya sama). Tambahin:

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Simpan, lalu servernya muncul di daftar MCP beserta tool-nya.

</details>

<details>
<summary><b>Continue</b> (ekstensi VS Code dan JetBrains)</summary>

Buat file `.continue/mcpServers/craftland.yaml` di project kamu:

```yaml
name: CraftLand MCP
version: 0.0.1
schema: v1
mcpServers:
  - name: craftland
    command: npx
    args:
      - "-y"
      - "github:RezaAbangkuy/CraftLand-MCP"
    env:
      CRAFTLAND_MCP_URL: "http://localhost:PORT/mcp"
```

Tool MCP cuma tersedia di mode Agent Continue.

</details>

<details>
<summary><b>Windsurf</b> (<code>~/.codeium/windsurf/mcp_config.json</code>)</summary>

Filenya juga bisa dibuka dari Cascade: klik ikon MCPs, lalu Configure.

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

</details>

<details>
<summary><b>Zed</b> (<code>settings.json</code>)</summary>

Zed pakai `context_servers`, bukan `mcpServers`. Buka filenya lewat action `zed: open settings file`:

```json
{
  "context_servers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Titik hijau di sebelah `craftland` di setting Agent Panel artinya sudah jalan.

</details>

<details>
<summary><b>Google Antigravity</b></summary>

Di panel agen buka menu, pilih **MCP Servers**, lalu **Manage MCP Servers**, lalu **View raw config**, dan tambahin entry `mcpServers` seperti biasa:

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

</details>

#### Aplikasi desktop

<details>
<summary><b>Claude Desktop</b></summary>

Buka **Settings, Developer, Edit Config**. Filenya `~/Library/Application Support/Claude/claude_desktop_config.json` di macOS dan `%APPDATA%\Claude\claude_desktop_config.json` di Windows. Tambahin:

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

Tutup aplikasinya sepenuhnya lalu buka lagi. Di Windows pakai bentuk `cmd /c` di bawah kalau `npx` nggak ketemu.

</details>

#### Client lain

Client MCP apa pun yang bisa nyalain server stdio lokal bisa dipakai. Cari menu "add MCP server" atau "MCP settings", lalu isi:

| Kolom | Isi |
|---|---|
| command | `npx` |
| args | `-y` dan `github:RezaAbangkuy/CraftLand-MCP` |
| env | `CRAFTLAND_MCP_URL` (atau `CRAFTLAND_MCP_COMMAND` dan `CRAFTLAND_MCP_ARGS`), opsional `CRAFTLAND_PROJECT_DIR` |

Kebanyakan client nerimanya dalam bentuk JSON `mcpServers` di atas. Kalau client kamu minta bentuk lain, yang beda cuma nama field-nya.

### Windows, Linux, macOS, dan WSL

**Windows.** Kalau client bilang `spawn npx ENOENT` atau nggak nemu `npx`, jalanin lewat `cmd`:

```json
"command": "cmd",
"args": ["/c", "npx", "-y", "github:RezaAbangkuy/CraftLand-MCP"]
```

Tulis path pakai garis miring biasa (`C:/Users/kamu/ProjectKu`) atau backslash ganda di JSON.

**Linux dan macOS dengan nvm, fnm, atau asdf.** Agen terminal ngelihat `PATH` shell kamu, tapi aplikasi yang dibuka dari desktop (Cursor, VS Code, Claude Desktop, Zed) sering nggak, jadi `npx` dan `node` "nggak ketemu" di situ. Pakai cara **C** dengan path absolut. Cari dengan `which node`:

```json
"command": "/home/kamu/.nvm/versions/node/v22.0.0/bin/node",
"args": ["/home/kamu/CraftLand-MCP/src/index.js"]
```

Install Node lewat package manager atau dari nodejs.org juga nyelesaiin masalah ini.

**WSL.** Usahain client dan proxy jalan di sisi yang sama. Kalau client jalan di dalam WSL tapi Craftland Studio jalan di Windows, `localhost` bisa jadi nggak nyampe ke Windows. Nyalain mirrored networking (`networkingMode=mirrored` di bawah `[wsl2]` di `%UserProfile%\.wslconfig`, lalu `wsl --shutdown`) atau pakai IP host Windows di `CRAFTLAND_MCP_URL`. `CRAFTLAND_PROJECT_DIR` harus path yang bisa dilihat langsung oleh proses proxy-nya.

### Pakai bareng 9Router, LiteLLM, OpenRouter, dan router model lain

Tool kayak [9Router](https://github.com/decolua/9router) ngatur request **model** kamu: client, lalu router, lalu provider AI. CraftLand MCP itu lapisan yang beda: client, lalu proxy, lalu Craftland Studio. Keduanya nggak saling nyentuh, jadi nggak ada yang perlu diatur di 9Router. Kerjain dua hal terpisah:

1. Arahin client kamu ke router sesuai dokumentasi router itu (Claude Code, Codex, Cline, Roo Code, Cursor, OpenCode, dan lainnya didukung 9Router).
2. Tambahin CraftLand MCP ke client yang sama seperti contoh di atas.

Satu hal yang perlu dicek: model yang dirouting harus support tool calling, kalau nggak agen nggak bisa pakai tool MCP apa pun. Model kecil dan gratisan biasanya lebih kuat kalau daftar tool-nya pendek, jadi mulai dari `CraftLand_find_tools` daripada muat semua 104 schema. Kombinasi dengan router tertentu belum dites satu per satu.

### Yang nggak bisa

Aplikasi chat di browser (ChatGPT, Gemini, atau Claude web) nggak bisa nyalain program di komputer kamu, jadi nggak bisa pakai proxy ini. Client yang cuma nerima **URL remote** buat MCP (misalnya HP) juga nggak bisa pakai proxy biasa: proxy ngobrol lewat stdio dan sengaja nggak buka port. Buat itu, pakai mode remote yang opsional: lihat [Pakai dari HP](docs/id/remote.md).

### 4. Restart client dan cek

Pas start, proxy nyetak `proxying N tools` ke stderr. Suruh agen kamu manggil `CraftLand_find_tools` tanpa argumen buat lihat daftar kategori.

### Update dan hapus

- **A. npx:** npx nyimpen cache. Buat dapet versi terbaru, hapus cache-nya (`rm -rf ~/.npm/_npx` di Linux dan macOS, `Remove-Item -Recurse -Force "$env:LOCALAPPDATA\npm-cache\_npx"` di PowerShell), lalu restart client.
- **B. Global:** jalanin lagi `npm install -g github:RezaAbangkuy/CraftLand-MCP`.
- **C. Clone:** `git pull && npm install`.
- **Hapus:** hapus entry `craftland` dari client kamu (`claude mcp remove craftland` buat Claude Code) dan, kalau mau, balikin entry `craftland_studio` yang asli.

### Pemecahan masalah

| Gejala | Solusi |
|---|---|
| `spawn npx ENOENT`, atau `npx` nggak ketemu | Di Windows pakai bentuk `cmd /c`. Di Linux dan macOS dengan nvm pakai cara C dengan path absolut. |
| Client bilang server timeout pas start pertama | Jalanin perintah `doctor` sekali di terminal supaya downloadnya ke-cache, atau pakai cara B. |
| `Set CRAFTLAND_MCP_URL ...` | Variabelnya belum ada di blok `env` client. Isi di shell nggak nyampe ke client yang nyalain proxy. |
| `ECONNREFUSED` | Craftland Studio belum jalan, port salah, atau kamu di WSL (lihat di atas). |
| Tool muncul dobel | Entry `craftland_studio` yang asli masih terdaftar di samping proxy. |
| `git` nggak ketemu pas download | Install git, atau pakai cara C dengan download ZIP. |
| Hasil tool terasa basi | Isi `CRAFTLAND_CACHE_TTL_MS=0` buat nyingkirin cache sebagai penyebab. |

Lebih lengkap di [Konfigurasi](docs/id/configuration.md). Kalau tetap nggak beres, [buka issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) dan tempel baris `[craftland-mcp]` dari log MCP client kamu.

## Cek setup

Jalanin `doctor` pakai environment variable yang sama kayak di config client. Yang dicek: versi Node, koneksi ke Craftland, deny list, dan folder project. Kalau ada yang salah, exit code-nya 1.

```bash
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor
```

Di Windows PowerShell, isi dulu `$env:CRAFTLAND_MCP_URL="http://localhost:PORT/mcp"`, baru jalanin perintah `npx` yang sama. Kalau pakai clone, boleh `npm run doctor`.

## Tool

Proxy nampilin semua tool Craftland (**104**) plus **3** tool proxy dan **4** tool file. Daftar lengkap beserta deskripsinya ada di [docs/id/tools.md](docs/id/tools.md). Buat satu tabel berisi semua 111 tool beserta letaknya, lihat [Indeks tool](docs/id/tool-index.md).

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
| Tool proxy: `CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose` | 3 |
| Tool file, hanya dengan `CRAFTLAND_PROJECT_DIR`: `CraftLand_write_asset`, `CraftLand_restore_asset`, `CraftLand_sync_assets`, `CraftLand_search_assets` | 4 |

</details>

<details>
<summary><b>Contoh panggilan <code>CraftLand_batch</code></b></summary>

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

Client MCP apa pun yang bisa menjalankan server stdio lokal: Claude Code, Codex CLI, Gemini CLI, Qwen Code, OpenCode, Cursor, VS Code dengan Copilot, Cline, Roo Code, Kilo Code, Continue, Windsurf, Zed, Antigravity, Claude Desktop, dan lainnya. Contoh config tiap client ada di [Instalasi](#instalasi).

</details>

<details>
<summary><b>Harus clone repo-nya?</b></summary>

Nggak. `npx -y github:RezaAbangkuy/CraftLand-MCP` jalanin langsung dari GitHub. Butuh Node.js 20 atau lebih baru dan git. Clone cuma perlu buat development atau client yang nggak bisa jalanin `npx`.

</details>

<details>
<summary><b>Bisa dipakai bareng 9Router atau router model lain?</b></summary>

Bisa, keduanya independen. Router kayak 9Router ngurus request model dari client kamu, dan CraftLand MCP ditambahin ke client yang sama sebagai server MCP. Model yang dirouting harus support tool calling. Lihat [Pakai bareng 9Router](#pakai-bareng-9router-litellm-openrouter-dan-router-model-lain).

</details>

<details>
<summary><b>Proxy ini buka port jaringan?</b></summary>

Nggak. Proxy ngobrol sama client lewat stdio doang dan nggak buka port sendiri. Satu-satunya pengecualian adalah program opsional `craftland-mcp-remote`, yang membuka port HTTP berpengaman token hanya saat kamu menjalankannya (lihat [Pakai dari HP](docs/id/remote.md)). Detailnya di [kebijakan keamanan](SECURITY.md).

</details>

<details>
<summary><b>Gimana kalau Craftland nambah atau ngubah tool?</b></summary>

Santai, nggak perlu ngapa-ngapain. Tool ditemukan pas start, bukan ditulis manual, dan notifikasi `list_changed` diteruskan supaya client update sendiri.

</details>

<details>
<summary><b>Agen bisa edit script selagi Craftland Studio kebuka?</b></summary>

Bisa. Isi `CRAFTLAND_PROJECT_DIR`, lalu pakai `CraftLand_write_asset`. Tool ini nyimpan salinan editor dulu, backup file lama, nulis file baru, refresh di editor, lalu lapor apakah editor ngelihat isi baru dan ada error baru atau nggak. Penulisan dibatasi di `Assets/`. Tanpa `CRAFTLAND_PROJECT_DIR`, tool file nggak ditampilkan sama sekali.

</details>

<details>
<summary><b>Bisa batalin edit yang salah?</b></summary>

Bisa. Sebelum tiap edit file yang sudah ada, versi lamanya disimpan di `.craftland-mcp/backups/` (50 terbaru disimpan). `CraftLand_restore_asset` balikin versi terbaru, atau versi yang kamu pilih, dan dengan `list` dia cuma nampilin versi yang ada. Kalau agen mengirim `backup: false`, edit itu nggak punya backup.

</details>

<details>
<summary><b>File berubah di luar editor (misalnya `git pull`). Gimana editor tahu?</b></summary>

Panggil `CraftLand_sync_assets`. Tool ini nemuin file di `Assets/` yang berubah di disk sejak sync terakhir dan me-refresh semuanya dalam satu call. Pakai `dryRun` kalau cuma mau lihat daftarnya.

</details>

<details>
<summary><b>Agen bisa playtest game-nya?</b></summary>

Belum. Server MCP Craftland belum punya tool buat mulai sesi main atau ngirim input, jadi proxy juga nggak bisa nambahin. Yang bisa: kamu main map-nya, terus agen manggil `CraftLand_diagnose` buat baca error-nya, lihat baris source yang ditunjuk, benerin file-nya, lalu build lagi buat ngecek. Kalau nanti Craftland nambah tool playtest, proxy otomatis ikut nge-mirror.

</details>

<details>
<summary><b>Bisa nggak aku cegah agen ngehapus aset?</b></summary>

Bisa. Isi `CRAFTLAND_DENY=asset-delete` (pisahin pakai koma kalau tool-nya banyak). Tool yang diblokir hilang dari daftar tool dan juga gagal di dalam `CraftLand_batch`.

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

Kredit yang tampil saat proxy jalan, boleh. Secara default CraftLand MCP nampilin satu baris kredit di log startup, satu baris di akhir `doctor`, dan catatan singkat di deskripsi setiap tool `CraftLand_*`. Isi `CRAFTLAND_CREDIT=off` untuk menyembunyikan ketiganya. Kredit ini tidak pernah ditambahkan ke hasil tool Craftland.

Yang tetap ada, karena Apache 2.0 mewajibkannya ikut di setiap salinan: file `LICENSE` dan `NOTICE` serta catatan di header source. Menyembunyikan kredit saat jalan tidak menghapusnya, dan menghapusnya dari salinan yang kamu bagikan tidak diperbolehkan.

</details>

## Dokumentasi

| Topik | Panduan |
|---|---|
| **Setup dan penggunaan** | [Konfigurasi](docs/id/configuration.md) · [Pakai dari HP](docs/id/remote.md) · [Daftar tool](docs/id/tools.md) · [Indeks tool](docs/id/tool-index.md) |
| **Proyek** | [Kontribusi](CONTRIBUTING.md) · [Kode Etik](CODE_OF_CONDUCT.md) · [Kebijakan keamanan](SECURITY.md) · [Changelog](CHANGELOG.md) · [Lisensi](LICENSE) · [Notice](NOTICE) |
| **Untuk agen AI** | [llms.txt](llms.txt): referensi ringkas yang hemat token, lengkap dengan panduan install |
| **English** | [README](README.md) · [Configuration](docs/configuration.md) · [Tool catalog](docs/tools.md) · [Tool index](docs/tool-index.md) |
| **Bahasa lain** | README singkat di [docs/translations](docs/translations): Melayu, 简体中文, 日本語, العربية, Español, Français, Deutsch, Português (BR), Русский |

## Pengembangan

```bash
npm install
npm test
```

```
src/index.js     server proxy: koneksi upstream, penerusan request
src/extras.js    fitur khusus proxy: cache baca, CraftLand_batch, CraftLand_find_tools
src/files.js     tool file: tulis, restore, sync, dan cari aset
src/diagnose.js  CraftLand_diagnose: build, baca console, petakan error ke baris source
src/doctor.js    pengecekan setup buat perintah doctor
src/remote.js    craftland-mcp-remote: jembatan HTTP opsional dengan token akses, untuk HP
src/remote-auth.js  config dan helper token untuk jembatan remote
src/brand.js     kredit pembuat: log startup, doctor, dan deskripsi tool CraftLand_* (CRAFTLAND_CREDIT=off menyembunyikannya)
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
