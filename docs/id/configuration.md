# Konfigurasi

[English](../configuration.md) | **Bahasa Indonesia**

Proxy dikonfigurasi lewat environment variable. Beberapa opsi juga bisa diberikan sebagai flag command line.

## Menyambung ke Craftland

Atur **salah satu** dari dua mode koneksi.

| Variable | Flag | Keterangan |
|---|---|---|
| `CRAFTLAND_MCP_URL` | `--url` | URL server MCP Craftland. Streamable HTTP dicoba dulu, lalu SSE. |
| `CRAFTLAND_MCP_COMMAND` | `--command` | Executable yang menjalankan server MCP Craftland via stdio. |
| `CRAFTLAND_MCP_ARGS` | `--args` | Argumen untuk command. Array JSON (`["a","b"]`) atau string dipisah spasi. |
| `CRAFTLAND_MCP_HEADERS` | | Objek JSON berisi header HTTP tambahan, misalnya token auth. Hanya untuk mode URL. |

Kalau command dan URL sama-sama diisi, command yang dipakai. Kalau keduanya kosong, proxy berhenti dengan pesan error.

## Perilaku

| Variable | Flag | Default | Keterangan |
|---|---|---|---|
| `CRAFTLAND_PREFIX` | | `off` | Isi `on` (atau `1`, `true`, `yes`) supaya semua tool mirror tampil dengan awalan `CraftLand_`, misalnya `CraftLand_asset-list`. Lihat [Awalan nama tool](#awalan-nama-tool). |
| `CRAFTLAND_DENY` | `--deny` | kosong | Nama tool dipisah koma yang disembunyikan dan diblokir, misalnya `asset-delete,fc-asset-registration-remove`. Kalau awalan aktif, bentuk berawalan (`CraftLand_asset-delete`) juga bisa dipakai. |
| `CRAFTLAND_TIMEOUT_MS` | | `600000` | Timeout per call dalam milidetik. Timer di-reset saat server melaporkan progress. |
| `CRAFTLAND_CACHE_TTL_MS` | | `300000` | Umur hasil baca yang di-cache dalam milidetik. `0` mematikan cache. |
| `CRAFTLAND_CONNECT_WAIT_MS` | | `8000` | Lama proxy menunggu Craftland saat start. Setelah itu proxy tetap jalan (yang tampil cuma tool `CraftLand_*`) dan terus mencoba nyambung di latar belakang; daftar tool lengkap muncul begitu Craftland menjawab. `0` berarti nunggu dan langsung gagal kalau tidak nyambung. |
| `CRAFTLAND_HEARTBEAT_MS` | | `15000` | Selama sebuah call jalan, proxy kirim ping progress ke client sebesar interval ini, supaya client yang me-reset timeout saat ada progress tetap menunggu. `0` mematikannya. |
| `CRAFTLAND_UPDATE_CHECK` | | `on` | Pas start, proxy nanya GitHub versi di `package.json` branch `main` (paling sering sekali per 12 jam) dan nulis di log cara update kalau ada yang lebih baru. `doctor` juga nampilin. Isi `off` supaya nggak pernah ngontak GitHub. Fork ngecek repo-nya sendiri. |
| `CRAFTLAND_AUTO_UPDATE` | | `off` | Isi `on` supaya update dikerjain otomatis. Clone di-update pakai `git pull --ff-only` (cuma kalau nggak ada perubahan lokal) lalu `npm install`; install global pakai `npm install -g`; buat `npx`, entry cache dihapus pas proxy keluar, jadi start berikutnya download versi baru. Proxy yang lagi jalan nggak ngubah dirinya sendiri: restart client buat pakai versi baru. Default mati karena ini jalanin kode dari GitHub tanpa kamu baca dulu. |
| `CRAFTLAND_CREDIT` | | `on` | Isi `off` (atau `0`, `false`, `no`, `hide`) untuk menyembunyikan kredit pembuat yang tampil saat proxy jalan. Lihat [Kredit pembuat](#kredit-pembuat). |

### Awalan nama tool

Tool proxy dan tool file `CraftLand_*` selalu berawalan itu. Tool yang di-mirror dari Craftland tetap memakai nama aslinya (`asset-list`, `eca-graph-get`, ...) kecuali kamu mengisi `CRAFTLAND_PREFIX=on`. Kalau aktif, semua tool mirror tampil sebagai `CraftLand_<nama>`, misalnya `CraftLand_asset-list`, jadi semua tool proxy ini berawalan `CraftLand_` dan gampang dibedakan dari server MCP lain. Daftar lengkapnya ada di [Indeks tool](tool-index.md).

Apa yang berubah dan apa yang tidak:

- Yang berubah cuma nama yang dilihat client. Proxy dan Craftland tetap memakai nama polosnya, dan hasil tool diteruskan apa adanya.
- Kalau awalan aktif, call bisa memakai salah satu bentuk, termasuk di dalam `CraftLand_batch`. `CRAFTLAND_DENY` juga menerima kedua bentuk. Kalau awalan mati, hanya nama polos yang jalan.
- `CraftLand_find_tools` mencari di nama yang dilihat client, jadi kata kunci seperti `craftland` cocok dengan semua tool mirror saat awalan aktif. `category` tetap berarti bagian nama polos sebelum `-` pertama (`asset`, `eca`, `timeline`).
- Awalan adalah bagian dari nama tool, jadi apa pun di sisi client yang mencocokkan nama tool (allow list, aturan izin, prompt yang disimpan) harus memakai nama baru setelah kamu menyalakan atau mematikannya.
- Restart client setelah mengubahnya.

### Kredit pembuat

Secara default CraftLand MCP menampilkan kredit singkat untuk pembuatnya, RezaResduy, di tiga tempat: satu baris di log startup (stderr), baris terakhir `doctor`, dan catatan di ujung deskripsi setiap tool `CraftLand_*`. Kredit ini tidak pernah ditambahkan ke hasil tool Craftland.

Kamu yang memilih mau melihatnya atau tidak. `CRAFTLAND_CREDIT=off` menyembunyikan ketiganya. Yang tidak berubah karena pengaturan ini: file `LICENSE` dan `NOTICE` serta catatan di header source. Sesuai Apache License 2.0, semuanya tetap ikut di setiap salinan atau fork yang kamu bagikan.

## Tool file

Mengisi `CRAFTLAND_PROJECT_DIR` mengaktifkan tool file. Tanpa itu, tool file tidak ditampilkan sama sekali.

| Variable | Flag | Default | Keterangan |
|---|---|---|---|
| `CRAFTLAND_PROJECT_DIR` | `--project` | kosong | Path absolut folder project Craftland, yaitu folder yang berisi `Assets/`. |
| `CRAFTLAND_LOG_DELAY_MS` | | `1000` | Lama `CraftLand_write_asset` menunggu setelah refresh sebelum membaca error editor, dan lama `CraftLand_diagnose` menunggu setelah build, supaya proses compile sempat melapor. |
| `CRAFTLAND_SEARCH_DIRS` | | kosong | Folder project tambahan (atau folder yang menampung project) yang juga dicari `CraftLand_search_assets`. Pisahkan dengan `;` di Windows, `:` di tempat lain. |

Semua tool file hanya menulis di dalam `<project>/Assets`. Backup dan file sementara disimpan di `<project>/.craftland-mcp/`; tambahkan folder itu ke `.gitignore`. Maksimal 50 versi backup disimpan. Hanya file teks sampai 5 MB yang diedit.

### `CraftLand_write_asset`

Mengedit file di disk selagi editor tetap terbuka. Langkahnya: `asset-save` (supaya salinan editor yang belum disimpan tidak hilang), baca file, backup, tulis, `asset-refresh`, lalu cek editor.

| Argumen | Tipe | Keterangan |
|---|---|---|
| `path` | string | Path relatif project, misalnya `Assets/ECA/WeaponPickup.fcg`. Awalan `asset://` boleh. |
| `content` | string | Isi file baru secara utuh. Pakai ini atau `edits`, jangan dua-duanya. |
| `edits` | array | Item berbentuk `{ "old_str": string, "new_str": string }`. Tiap `old_str` harus cocok tepat satu kali, kalau tidak tidak ada yang ditulis. |
| `create` | boolean | Izinkan membuat file yang belum ada (dengan `content`). Default `false`. |
| `backup` | boolean | Backup versi sebelumnya. Default `true`. |
| `check` | boolean | Setelah refresh, bandingkan isi di editor dengan file baru dan laporkan error editor baru. Default `true`. |

Line ending CRLF dan BOM UTF-8 pada file yang sudah ada dipertahankan. File yang bukan UTF-8 yang valid ditolak dan dibiarkan utuh. Kalau refresh gagal, file tetap tertulis di disk dan hasilnya menyebutkan itu.

### `CraftLand_restore_asset`

Mengembalikan file dari backup lalu me-refresh-nya. Argumen: `path`, `version` opsional (default: terbaru), dan `list` untuk hanya menampilkan versi yang tersedia. File saat ini di-backup dulu.

### `CraftLand_sync_assets`

Me-refresh file di `Assets/` yang berubah di disk sejak sync terakhir (file `.meta` dan folder tersembunyi dilewati). Argumen: `since` (menit ke belakang sebagai angka, atau waktu ISO; default sync sebelumnya, atau saat proxy start) dan `dryRun` untuk hanya menampilkan daftar file.

### `CraftLand_search_assets`

Mencari file dan teks di `Assets/` di disk, di semua subfolder, buat nemuin script, UI, atau aset yang kamu sudah lupa ada di folder mana. Hanya baca. Isi minimal salah satu:

- `name`: sebagian path atau nama file, tanpa membedakan huruf besar kecil (misalnya `menu` atau `UI/Shop`).
- `ext`: hanya file dengan ekstensi ini, misalnya `fcg`.
- `query`: teks yang dicari di dalam file; hasilnya `path:baris`.

Kalau cuma `name` dan/atau `ext`, hasilnya daftar file yang cocok. `limit` membatasi jumlah baris atau file (default `50`). Pencarian teks pakai teks biasa tanpa membedakan huruf besar kecil; file biner, file `.meta`, dan file di atas 5 MB dilewati. Daftar file tidak pernah memuat file `.meta`. `days`, `sort`, `project`, dan pencarian di beberapa project dijelaskan di [search.md](../search.md).

## Setup client

Ganti entry `craftland_studio` yang sudah ada dengan proxy supaya tool tidak muncul dobel. Taruh variable di blok `env` client (atau flag `-e`), bukan di shell kamu, karena yang menjalankan proxy adalah client.

Contoh di bawah memakai cara **A**: `npx -y github:RezaAbangkuy/CraftLand-MCP`. Butuh Node.js 20 atau lebih baru dan git, tanpa clone dan tanpa `npm install`.

- **B. Install global:** `npm install -g github:RezaAbangkuy/CraftLand-MCP`, lalu pakai `craftland-mcp` sebagai command, bukan `npx -y github:RezaAbangkuy/CraftLand-MCP`.
- **C. Clone:** `git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git`, lalu `cd CraftLand-MCP && npm install`. Pakai `node` sebagai command dan path absolut ke `src/index.js` sebagai argumennya. Pilih ini kalau client tidak bisa menjalankan `npx` (sering terjadi dengan nvm di Linux dan macOS).

Di semua contoh, `CRAFTLAND_PREFIX=on` opsional (lihat [Awalan nama tool](#awalan-nama-tool)) dan `CRAFTLAND_PROJECT_DIR` hanya perlu untuk tool file. Ganti `PORT` dengan port server MCP Craftland kamu. Contoh config untuk editor dan aplikasi desktop (Cursor, VS Code, Cline, Roo Code, Kilo Code, Continue, Windsurf, Zed, Antigravity, Claude Desktop) ada di [README](../../README.id.md).

### Terminal agent

**Claude Code**

```bash
claude mcp add craftland --scope user \
  -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp \
  -e CRAFTLAND_PREFIX=on \
  -e CRAFTLAND_PROJECT_DIR=/path/ke/project/kamu \
  -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

`--scope user` bikin proxy tersedia di semua folder; hilangkan kalau cuma untuk project saat ini. Di Windows taruh `cmd /c` sebelum `npx`. Cek dengan `claude mcp list` atau `/mcp` di dalam Claude Code. Hapus dengan `claude mcp remove craftland`.

**Codex CLI** (`~/.codex/config.toml`)

```bash
codex mcp add craftland --env CRAFTLAND_MCP_URL=http://localhost:PORT/mcp --env CRAFTLAND_PREFIX=on -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Atau edit filenya sendiri:

```toml
[mcp_servers.craftland]
command = "npx"
args = ["-y", "github:RezaAbangkuy/CraftLand-MCP"]
env = { CRAFTLAND_MCP_URL = "http://localhost:PORT/mcp", CRAFTLAND_PREFIX = "on" }
```

Di Windows pakai `command = "cmd"` dan `args = ["/c", "npx", "-y", "github:RezaAbangkuy/CraftLand-MCP"]`.

**Gemini CLI** (`~/.gemini/settings.json`) dan **Qwen Code** (`~/.qwen/settings.json`)

Keduanya bentuknya sama. Project bisa punya `.gemini/settings.json` atau `.qwen/settings.json` sendiri.

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": {
        "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp",
        "CRAFTLAND_PREFIX": "on"
      }
    }
  }
}
```

**OpenCode** (`opencode.json` di project, atau `~/.config/opencode/opencode.json`)

```json
{
  "$schema": "https://opencode.ai/config.json",
  "mcp": {
    "craftland": {
      "type": "local",
      "command": ["npx", "-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "enabled": true,
      "environment": {
        "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp",
        "CRAFTLAND_PREFIX": "on"
      }
    }
  }
}
```

`command` di OpenCode berupa satu array (program dan argumen jadi satu) dan variable-nya ditaruh di `environment`.

**Client JSON, upstream stdio**

Kalau Craftland dijalankan lewat command, bukan URL, kasih proxy `CRAFTLAND_MCP_COMMAND` dan `CRAFTLAND_MCP_ARGS`:

```json
{
  "mcpServers": {
    "craftland": {
      "command": "npx",
      "args": ["-y", "github:RezaAbangkuy/CraftLand-MCP"],
      "env": {
        "CRAFTLAND_MCP_COMMAND": "path/ke/craftland-mcp-server",
        "CRAFTLAND_MCP_ARGS": "[\"--flag\"]",
        "CRAFTLAND_PREFIX": "on"
      }
    }
  }
}
```

### Cek hasilnya

Jalankan `doctor` dengan variable yang sama seperti config client kamu. Ia mengecek versi Node, koneksi ke Craftland, deny list, dan folder project, lalu keluar dengan kode 1 kalau ada yang salah.

```bash
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor
```

Setelah itu restart client dan minta agent memanggil `CraftLand_find_tools` tanpa argumen.

## Cache baca

Lookup statis di-cache selama `CRAFTLAND_CACHE_TTL_MS`:

- Schema dan katalog: `entity-type-schemas-get`, `component-list`, `component-schema-get`, `eca-list-actions`, `eca-list-events`, `eca-list-types`, `eca-list-valuations`, `eca-list-addable-components`, `eca-get-action`, `eca-get-event`, `eca-get-type`, `eca-get-valuation`, `eca-get-block-type`, `eca-block-config-list`, `eca-block-config-get`
- Metadata project dan store: `asset-supported-types`, `asset-library-categories`, `asset-store-categories`, `scene-map-list`, `behavior-tree-list-node-templates`

Cache memakai kunci nama tool + argumen, dan hanya hasil sukses yang disimpan. Cache dikosongkan ketika:

- tool yang namanya mengandung `create`, `update`, `upsert`, `delete`, `remove`, `import`, `refresh`, `set-`, `add-`, `clone`, `instantiate`, `detach`, `save`, `build`, `paste`, `connect`, `apply`, `recommend`, `report`, `clear`, `reset`, atau `subscribe` berhasil dijalankan, atau
- Craftland mengirim notifikasi `tools/list_changed`.

Tool yang bergantung pada kondisi project seperti `asset-get`, `asset-list`, dan `asset-entity-get` tidak pernah di-cache. Nama di atas adalah nama polos; cache bekerja sama saja dengan `CRAFTLAND_PREFIX=on`.

## Tool proxy

### `CraftLand_batch`

Menjalankan beberapa tool call dalam satu request.

| Argumen | Tipe | Keterangan |
|---|---|---|
| `calls` | array, 1-50 | Item berbentuk `{ "name": string, "arguments": object }`. Dengan `CRAFTLAND_PREFIX=on`, `name` boleh berawalan atau nama polos. |
| `parallel` | boolean | Jalankan semua call sekaligus. Hanya untuk call yang saling bebas. `stopOnError` diabaikan. |
| `stopOnError` | boolean | Hanya mode berurutan. Default `true`. |

Tiap call dilaporkan sebagai `[i/n] nama-tool ok|ERROR` diikuti konten call itu sendiri, jadi gambar dan output terstruktur tetap utuh. Call ke tool yang ada di deny list gagal satu per satu. Tool `CraftLand_` milik proxy sendiri yang bersarang, termasuk tool file, ditolak.

### `CraftLand_find_tools`

Mencari katalog tool.

| Argumen | Tipe | Keterangan |
|---|---|---|
| `query` | string | Kata-kata yang semuanya harus ada di nama tool (seperti yang dilihat client) atau deskripsinya. |
| `category` | string | Bagian nama tool sebelum `-` pertama, misalnya `asset`, `eca`, `timeline`. Awalan tidak termasuk. |
| `limit` | number | Jumlah hasil maksimum. Default `15`. |

Tanpa argumen, hasilnya jumlah tool dan daftar kategori.

### `CraftLand_diagnose`

Mencari tahu apa yang salah di project dan menunjuk file yang perlu diperbaiki. Tool ini **tidak** menjalankan game: server MCP Craftland tidak punya tool playtest. Mainkan map di editor dulu, lalu panggil `CraftLand_diagnose` untuk membaca apa yang terkumpul di console. Selalu ditampilkan; cuplikan source butuh `CRAFTLAND_PROJECT_DIR`.

Langkahnya: `game-build` opsional, tunggu `CRAFTLAND_LOG_DELAY_MS`, baca `game-console-get-logs` (satu call per tingkat), ambil entri dalam rentang waktu, kelompokkan pesan yang sama, cari path `Assets/...` dengan nomor baris di tiap pesan lalu tampilkan source di sekitar baris itu, kemudian `camera-screenshot` dan `ui-snapshot` opsional. Langkah yang gagal dicatat di laporan, bukan menggagalkan call.

| Argumen | Tipe | Keterangan |
|---|---|---|
| `build` | `"debug"` atau `"release"` | Jalankan `game-build` dulu. Kosongkan untuk hanya membaca console. |
| `since` | number atau string | `"last"` (sejak `CraftLand_diagnose` sebelumnya, atau saat proxy start; default), `"all"`, menit ke belakang, atau waktu ISO. Dengan `build`, default-nya hanya entri dari build itu. |
| `types` | array | `"error"` dan/atau `"warning"`. Default `["error"]`. |
| `category` | string | Hanya satu sumber log: `editor`, `client`, `server`, `ai`, `system`, `build`, `resource`, `release`. |
| `keyword` | string | Hanya entri yang mengandung teks ini. |
| `context` | number | Jumlah baris source di atas dan di bawah baris error. Default `3`, maks `20`. |
| `maxIssues` | number | Default `20`, maks `100`. |
| `screenshot` | boolean | Ambil juga `camera-screenshot` (tampilan 3D editor, bukan playtest). |
| `ui` | boolean | Ambil juga `ui-snapshot`. |

Laporan kosong hanya berarti console tidak punya entri baru. Itu tidak membuktikan game berjalan benar, karena console hanya menampilkan kode yang sudah pernah jalan.

Alur yang biasa: mainkan map, `CraftLand_diagnose`, perbaiki file dengan `CraftLand_write_asset`, lalu `CraftLand_diagnose` dengan `build: "debug"` untuk mengecek.

## Pemecahan masalah

- **`Set CRAFTLAND_MCP_URL ...`**: mode koneksi belum diatur. Isi URL atau command di blok `env` client.
- **Tool mirror tidak berawalan `CraftLand_`**: `CRAFTLAND_PREFIX` mati (default). Isi `on` di blok `env` client lalu restart client.
- **Entri `CRAFTLAND_DENY` berawalan tidak memblokir apa-apa**: bentuk berawalan hanya jalan kalau `CRAFTLAND_PREFIX=on`. Pakai nama polos (`asset-delete`) atau nyalakan awalannya.
- **Tool muncul dobel**: entry `craftland_studio` yang asli masih terdaftar di samping proxy.
- **`spawn npx ENOENT`**: di Windows jalankan lewat `cmd /c npx ...`. Di Linux dan macOS dengan nvm, pakai cara C dengan path absolut ke `node` dan `src/index.js`.
- **Call kena timeout**: naikkan `CRAFTLAND_TIMEOUT_MS`.
- **Client timeout di start pertama**: jalankan perintah `doctor` sekali di terminal supaya download-nya ke-cache, atau pakai cara B.
- **Craftland ketutup atau crash**: proxy nyambung ulang sendiri di call berikutnya. Call baca diulang sekali setelah nyambung ulang; call tulis tidak diulang karena mungkin sudah terlanjur diterapkan, jadi cek project lalu panggil lagi.
- **`Craftland Studio is not connected yet`**: Craftland belum jalan waktu proxy start. Jalankan Craftland; proxy terus mencoba dan tool muncul sendiri. Instruksi server baru ikut setelah proxy di-restart.
- **Tool file tidak muncul**: isi `CRAFTLAND_PROJECT_DIR` dengan folder yang berisi `Assets/`.
- **`editor refresh failed`**: file sudah tertulis di disk. Pastikan Craftland berjalan, lalu panggil `CraftLand_sync_assets`.
- **`CraftLand_diagnose` tidak menemukan apa-apa**: console hanya berisi kode yang sudah pernah jalan. Mainkan map, lalu panggil lagi, atau isi `since: "all"` untuk membaca entri lama.
- **Hasil schema terasa basi**: set `CRAFTLAND_CACHE_TTL_MS=0` untuk menyingkirkan cache sebagai penyebab.
- **Log**: proxy menulis ke stderr. Cek log MCP client kamu untuk baris berawalan `[craftland-mcp]`.
