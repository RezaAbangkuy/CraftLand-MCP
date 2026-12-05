# Changelog

All notable changes are listed here. / Semua perubahan penting dicatat di sini.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.3.0]

### Added
- File tools, enabled with `CRAFTLAND_PROJECT_DIR`: `proxy_write_asset` edits a text asset on disk while Craftland Studio stays open (save, backup, write, refresh, verify), `proxy_restore_asset` restores a backup, `proxy_sync_assets` refreshes files changed on disk by other tools. / Tool file yang diaktifkan dengan `CRAFTLAND_PROJECT_DIR`: edit aset teks di disk tanpa menutup Craftland Studio, restore backup, dan sync file yang diubah di luar editor.
- `CRAFTLAND_LOG_DELAY_MS` option. / Opsi `CRAFTLAND_LOG_DELAY_MS`.
- Tool catalog, security policy, contributing guide and issue template. / Katalog tool, kebijakan keamanan, panduan kontribusi, dan template issue.

## [0.2.0]

### Added
- `proxy_batch`: run up to 50 tool calls in one request, sequentially or in parallel. / Jalankan sampai 50 tool call dalam satu request.
- `proxy_find_tools`: search the tool catalog by keyword or category. / Cari katalog tool berdasarkan kata kunci atau kategori.
- Read cache for static lookups, cleared on writes and on `tools/list_changed`; configurable with `CRAFTLAND_CACHE_TTL_MS`. / Cache baca untuk lookup statis.
- Bilingual documentation (English and Indonesian). / Dokumentasi dua bahasa.

## [0.1.0]

### Added
- Transparent proxy that mirrors all tools, resources and prompts of the `craftland_studio` MCP server, discovered at runtime. / Proxy transparan yang meng-mirror semua tool, resource, dan prompt server MCP `craftland_studio`.
- Connection over Streamable HTTP (with SSE fallback) or stdio. / Koneksi lewat Streamable HTTP (fallback SSE) atau stdio.
- Forwarding of server instructions and `list_changed` notifications; one automatic reconnect. / Meneruskan instructions dan notifikasi `list_changed`; satu kali reconnect otomatis.
- `CRAFTLAND_DENY` to hide and block tools. / `CRAFTLAND_DENY` untuk menyembunyikan dan memblokir tool.
