# Mode remote: pakai CraftLand MCP dari HP

`craftland-mcp-remote` adalah program kedua yang opsional. Program ini menjalankan proxy biasa lalu menyajikannya lewat Streamable HTTP, jadi MCP client yang tidak bisa menjalankan program lokal (HP, komputer lain) bisa nyambung dengan **URL dan token**.

Craftland Studio dan proxy tetap jalan di PC kamu. HP hanya mengirim perintah ke sana.

```
HP (aplikasi Claude, ...)  --HTTPS-->  tunnel  -->  craftland-mcp-remote (PC kamu)  -->  proxy  -->  Craftland Studio
```

Proxy biasa tidak berubah: tetap hanya lewat stdio dan tidak membuka port. Tidak ada yang terbuka kecuali kamu menjalankan `craftland-mcp-remote`.

## 1. Jalankan di PC

Pakai variabel yang sama seperti proxy biasa (`CRAFTLAND_MCP_URL` atau `CRAFTLAND_MCP_COMMAND` + `CRAFTLAND_MCP_ARGS`, `CRAFTLAND_DENY`, `CRAFTLAND_PROJECT_DIR`, ...), lalu jalankan:

```bash
export CRAFTLAND_MCP_URL="<url MCP craftland_studio>"
export CRAFTLAND_DENY="asset-delete,fc-asset-registration-remove"
export CRAFTLAND_REMOTE_TOKEN="$(node -e "console.log(require('crypto').randomBytes(24).toString('hex'))")"
echo "$CRAFTLAND_REMOTE_TOKEN"        # simpan, nanti ditempel di HP
npx -y -p github:RezaAbangkuy/CraftLand-MCP craftland-mcp-remote
```

Kalau `CRAFTLAND_REMOTE_TOKEN` tidak diisi, token acak baru dicetak di log setiap start.

Server mendengarkan di `127.0.0.1:8787` pada path `/mcp`. Cek dari PC: `http://127.0.0.1:8787/healthz` menjawab `{"ok":true}` tanpa token.

## 2. Beri HP alamat HTTPS yang bisa dijangkau

Server jalan di mesin kamu sendiri, jadi HP butuh tunnel. Pakai yang memberi **HTTPS**:

- **Cloudflare quick tunnel** (tanpa akun): `cloudflared tunnel --url http://127.0.0.1:8787` mencetak alamat `https://....trycloudflare.com`.
- **Tailscale** (HP dan PC di tailnet yang sama): `tailscale serve --bg 8787` menjaganya privat untuk perangkatmu; `tailscale funnel 8787` membuatnya publik.

Buka `https://<alamat-kamu>/healthz` di browser HP. Kalau muncul `{"ok":true}`, tunnel-nya jalan.

## 3. Daftarkan di HP

URL MCP kamu: `https://<alamat-kamu>/mcp`.

- **Aplikasi Claude:** tambah custom connector (Settings, Connectors, Add custom connector) di claude.ai atau aplikasinya, lalu tempel URL. Connector yang ditambah di satu perangkat muncul di perangkat lain dengan akun yang sama. Form custom connector mungkin tidak bisa mengisi header `Authorization`, jadi taruh token di URL: `https://<alamat-kamu>/mcp?token=<token>`. Menu bisa berubah, ikuti langkah terbaru di aplikasinya.
- **Client lain yang bisa isi header:** pakai URL polos dan kirim `Authorization: Bearer <token>`.

## Opsi

| Variabel | Default | Arti |
|---|---|---|
| `CRAFTLAND_REMOTE_TOKEN` | acak tiap start | Token akses, minimal 24 karakter. |
| `CRAFTLAND_REMOTE_HOST` / `--host` | `127.0.0.1` | Alamat yang didengarkan. Selain loopback akan muncul peringatan. |
| `CRAFTLAND_REMOTE_PORT` / `--port` | `8787` | Port (`0` memilih port bebas). |
| `CRAFTLAND_REMOTE_PATH` / `--path` | `/mcp` | Path URL endpoint. |
| `CRAFTLAND_REMOTE_MAX_SESSIONS` | `20` | Jumlah client terbanyak yang tersambung bersamaan. |
| `CRAFTLAND_REMOTE_SESSION_TTL_MS` | `1800000` | Sesi tanpa lalu lintas selama ini ditutup (`0` = tidak pernah). |

Semua opsi proxy biasa (`CRAFTLAND_TIMEOUT_MS`, `CRAFTLAND_CACHE_TTL_MS`, ...) juga berlaku.

## Keamanan

Siapa pun yang punya token bisa memakai semua tool yang tidak kamu blokir, termasuk yang menghapus aset, dan tool file kalau `CRAFTLAND_PROJECT_DIR` diisi.

- Isi `CRAFTLAND_DENY` sebelum membukanya. Program remote mencetak saran kalau belum diisi.
- Jaga token. Token di URL bisa tercatat di log tunnel dan riwayat HP, jadi pilih header kalau client mendukung, dan restart dengan token baru kalau bocor. Token yang dibuat otomatis berubah di setiap start.
- Pakai HTTPS saja. HTTP polos lewat internet memperlihatkan token ke semua yang dilalui. Jangan set `CRAFTLAND_REMOTE_HOST=0.0.0.0` kecuali di jaringan yang kamu percaya.
- Matikan kalau sudah selesai (`Ctrl+C`). Setelah itu tidak ada yang tetap terbuka.
- `/healthz` menjawab tanpa token dan tidak membocorkan apa pun selain bahwa server hidup.

## Pemecahan masalah

| Masalah | Yang dicek |
|---|---|
| `401 Unauthorized` | Token kosong atau salah. Cek spasi di ujung atau token yang berganti karena restart. |
| `Cannot listen on ...` | Port sudah dipakai. Pilih yang lain lewat `CRAFTLAND_REMOTE_PORT`. |
| Browser HP tidak bisa buka `/healthz` | Tunnel belum jalan atau menunjuk port yang salah. |
| `503 Too many open sessions` | Sesi lama masih dihitung. Tunggu TTL atau restart, atau naikkan `CRAFTLAND_REMOTE_MAX_SESSIONS`. |
| Daftar tool pendek | Craftland Studio belum terjangkau saat program remote start. Nyalakan Craftland Studio dulu, lalu restart. |
