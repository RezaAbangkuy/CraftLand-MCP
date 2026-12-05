# CraftLand-MCP

Proxy MCP untuk **craftland_studio**. Dia konek ke server Craftland yang asli, lalu
nge-copy **semua** tool, resource (`instructions://...`, `schema://...`) dan prompt-nya
secara otomatis saat jalan. Nggak ada schema yang ditulis manual, jadi kalau Craftland
nambah atau ngubah tool, proxy ini ikut otomatis.

## Pakai

```bash
npm install
```

Pilih salah satu cara konek ke server Craftland:

| Env | Isi |
|---|---|
| `CRAFTLAND_MCP_URL` | URL server (Streamable HTTP, fallback SSE), misal `http://localhost:PORT/mcp` |
| `CRAFTLAND_MCP_COMMAND` + `CRAFTLAND_MCP_ARGS` | kalau servernya stdio; args boleh JSON array atau dipisah spasi |
| `CRAFTLAND_MCP_HEADERS` | (opsional) JSON header, misal token |
| `CRAFTLAND_DENY` | (opsional) daftar tool yang disembunyikan + diblok, pisah koma, misal `asset-delete,fc-asset-registration-remove` |
| `CRAFTLAND_TIMEOUT_MS` | (opsional) timeout per call, default 600000 (10 menit, buat `game-build`) |

Config MCP client:

```json
{
  "mcpServers": {
    "craftland_studio": {
      "command": "node",
      "args": ["C:/path/ke/CraftLand-MCP/src/index.js"],
      "env": { "CRAFTLAND_MCP_URL": "http://localhost:PORT/mcp" }
    }
  }
}
```

## Test

```bash
npm test
```

Test jalan pakai server palsu (`test/fake-upstream.js`): cek semua tool ke-mirror, call
diteruskan, resource diteruskan, dan `CRAFTLAND_DENY` jalan.
