# Security Policy / Kebijakan Keamanan

## English

### Scope

CraftLand MCP is a local proxy. It forwards every request your MCP client sends to the Craftland Studio MCP server, with the same permissions the client already has. It does not add authentication and it listens on stdio only; it opens no network port of its own.

The optional `craftland-mcp-remote` program (see [Remote mode](docs/remote.md)) is the one exception: it opens an HTTP port, protected by an access token, only when you start it. It listens on `127.0.0.1` by default. Anyone with the token can call every tool that is not in `CRAFTLAND_DENY`, so set that list, use HTTPS and keep the token secret.

Because Craftland includes destructive tools such as `asset-delete` and `fc-asset-registration-remove`, an AI agent connected through the proxy can use them. To limit that, list them in `CRAFTLAND_DENY` (see [Configuration](docs/configuration.md)). Treat `CRAFTLAND_MCP_HEADERS` as a secret: keep tokens in your client's environment settings and out of version control.

The optional file tools (`CRAFTLAND_PROJECT_DIR`) read and write files on your disk. They are confined to the `Assets/` folder of that project, reject paths that escape it (including through symlinks), edit text files only, and keep backups in `.craftland-mcp/`. Leave `CRAFTLAND_PROJECT_DIR` unset if you do not want the agent to write files.

### Reporting a vulnerability

Please do not open a public issue for security problems. Use GitHub's private vulnerability reporting: open the **Security** tab of this repository and choose **Report a vulnerability**. Include the affected version, steps to reproduce and the impact you observed.

### Supported versions

Only the latest release on `main` receives fixes.

## Bahasa Indonesia

### Cakupan

CraftLand MCP adalah proxy lokal. Proxy meneruskan setiap request dari MCP client ke server MCP Craftland Studio dengan izin yang sama seperti yang sudah dimiliki client. Proxy tidak menambah autentikasi dan hanya berjalan lewat stdio; proxy tidak membuka port jaringan sendiri.

Program opsional `craftland-mcp-remote` (lihat [Mode remote](docs/id/remote.md)) adalah satu-satunya pengecualian: ia membuka port HTTP yang dilindungi token akses, hanya saat kamu menjalankannya. Defaultnya mendengarkan di `127.0.0.1`. Siapa pun yang punya token bisa memanggil semua tool yang tidak ada di `CRAFTLAND_DENY`, jadi isi daftar itu, pakai HTTPS, dan jaga token.

Karena Craftland punya tool yang merusak seperti `asset-delete` dan `fc-asset-registration-remove`, agen AI yang tersambung lewat proxy bisa memakainya. Untuk membatasi, daftarkan tool itu di `CRAFTLAND_DENY` (lihat [Konfigurasi](docs/id/configuration.md)). Anggap `CRAFTLAND_MCP_HEADERS` sebagai rahasia: simpan token di pengaturan environment client dan jangan masukkan ke version control.

Tool file opsional (`CRAFTLAND_PROJECT_DIR`) membaca dan menulis file di disk kamu. Tool ini dibatasi di folder `Assets/` project tersebut, menolak path yang keluar dari folder itu (termasuk lewat symlink), hanya mengedit file teks, dan menyimpan backup di `.craftland-mcp/`. Biarkan `CRAFTLAND_PROJECT_DIR` kosong kalau kamu tidak mau agen menulis file.

### Melaporkan celah keamanan

Jangan buka issue publik untuk masalah keamanan. Gunakan private vulnerability reporting dari GitHub: buka tab **Security** di repository ini lalu pilih **Report a vulnerability**. Sertakan versi yang terdampak, langkah reproduksi, dan dampak yang kamu amati.

### Versi yang didukung

Hanya rilis terbaru di `main` yang mendapat perbaikan.
