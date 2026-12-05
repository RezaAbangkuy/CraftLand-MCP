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
| `CRAFTLAND_DENY` | `--deny` | kosong | Nama tool dipisah koma yang disembunyikan dan diblokir, misalnya `asset-delete,fc-asset-registration-remove`. |
| `CRAFTLAND_TIMEOUT_MS` | | `600000` | Timeout per call dalam milidetik. Timer di-reset saat server melaporkan progress. |
| `CRAFTLAND_CACHE_TTL_MS` | | `300000` | Umur hasil baca yang di-cache dalam milidetik. `0` mematikan cache. |

## Setup client

Pakai path absolut. Ganti entry `craftland_studio` yang sudah ada supaya tool tidak muncul dobel.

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

**Client JSON (upstream stdio)**

```json
{
  "mcpServers": {
    "craftland": {
      "command": "node",
      "args": ["/path/absolut/ke/CraftLand-MCP/src/index.js"],
      "env": {
        "CRAFTLAND_MCP_COMMAND": "path/ke/craftland-mcp-server",
        "CRAFTLAND_MCP_ARGS": "[\"--flag\"]"
      }
    }
  }
}
```

## Cache baca

Lookup statis di-cache selama `CRAFTLAND_CACHE_TTL_MS`:

- Schema dan katalog: `entity-type-schemas-get`, `component-list`, `component-schema-get`, `eca-list-actions`, `eca-list-events`, `eca-list-types`, `eca-list-valuations`, `eca-list-addable-components`, `eca-get-action`, `eca-get-event`, `eca-get-type`, `eca-get-valuation`, `eca-get-block-type`, `eca-block-config-list`, `eca-block-config-get`
- Metadata project dan store: `asset-supported-types`, `asset-library-categories`, `asset-store-categories`, `scene-map-list`, `behavior-tree-list-node-templates`

Cache memakai kunci nama tool + argumen, dan hanya hasil sukses yang disimpan. Cache dikosongkan ketika:

- tool yang namanya mengandung `create`, `update`, `upsert`, `delete`, `remove`, `import`, `refresh`, `set-`, `add-`, `clone`, `instantiate`, `detach`, `save`, `build`, `paste`, `connect`, `apply`, atau `recommend` berhasil dijalankan, atau
- Craftland mengirim notifikasi `tools/list_changed`.

Tool yang bergantung pada kondisi project seperti `asset-get`, `asset-list`, dan `asset-entity-get` tidak pernah di-cache.

## Tool proxy

### `proxy_batch`

Menjalankan beberapa tool call dalam satu request.

| Argumen | Tipe | Keterangan |
|---|---|---|
| `calls` | array, 1-50 | Item berbentuk `{ "name": string, "arguments": object }`. |
| `parallel` | boolean | Jalankan semua call sekaligus. Hanya untuk call yang saling bebas. `stopOnError` diabaikan. |
| `stopOnError` | boolean | Hanya mode berurutan. Default `true`. |

Tiap call dilaporkan sebagai `[i/n] nama-tool ok|ERROR` diikuti konten call itu sendiri, jadi gambar dan output terstruktur tetap utuh. Call ke tool yang ada di deny list gagal satu per satu. Tool `proxy_` bersarang ditolak.

### `proxy_find_tools`

Mencari katalog tool.

| Argumen | Tipe | Keterangan |
|---|---|---|
| `query` | string | Kata-kata yang semuanya harus ada di nama atau deskripsi tool. |
| `category` | string | Bagian nama tool sebelum `-` pertama, misalnya `asset`, `eca`, `timeline`. |
| `limit` | number | Jumlah hasil maksimum. Default `15`. |

Tanpa argumen, hasilnya jumlah tool dan daftar kategori.

## Pemecahan masalah

- **`Set CRAFTLAND_MCP_URL ...`**: mode koneksi belum diatur. Isi URL atau command.
- **Tool muncul dobel**: entry `craftland_studio` yang asli masih terdaftar di samping proxy.
- **Call kena timeout**: naikkan `CRAFTLAND_TIMEOUT_MS`.
- **Hasil schema terasa basi**: set `CRAFTLAND_CACHE_TTL_MS=0` untuk menyingkirkan cache sebagai penyebab.
- **Log**: proxy menulis ke stderr. Cek log MCP client kamu untuk baris berawalan `[craftland-mcp]`.
