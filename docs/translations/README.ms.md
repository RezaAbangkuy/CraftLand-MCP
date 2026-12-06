<div align="center">

# CraftLand MCP

**Proksi MCP telus untuk Craftland Studio.**
Kurang pusingan permintaan. Lebih jimat konteks. Semua tool masih ada.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | **Bahasa Melayu** | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP berada di antara ejen AI anda dan pelayan MCP `craftland_studio`. Ia menyalin semua tool, resource dan prompt, kemudian menambah batching, carian tool, cache baca dan tool fail supaya ejen memerlukan lebih sedikit pusingan permintaan dan menggunakan konteks yang lebih kecil.

> Terjemahan ini ringkas. Dokumentasi penuh dalam bahasa Inggeris. Jika ada perbezaan, versi Inggeris yang terpakai.

## Mengapa guna ini

| Tanpa proksi | Dengan CraftLand MCP |
|---|---|
| Satu panggilan tool bagi setiap pusingan | `CraftLand_batch` menjalankan sehingga 50 panggilan dalam satu permintaan |
| Ejen memuatkan 104 skema tool untuk mencari yang sesuai | `CraftLand_find_tools` mencari mengikut kata kunci atau kategori |
| Carian statik yang sama diulang | Cache baca menjawabnya selama lima minit |
| Mengedit skrip pada cakera bermakna menutup editor | `CraftLand_write_asset` mengeditnya sementara editor kekal terbuka |
| Tool yang memusnahkan sentiasa boleh dicapai | `CRAFTLAND_DENY` menyembunyikan dan menyekat tool yang anda senaraikan |

## Mula pantas

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Gantikan `PORT` dengan port pelayan MCP Craftland anda. Memerlukan Node.js 20 atau lebih baharu. Gantikan entri `craftland_studio` yang asal dengan proksi ini supaya tool tidak muncul dua kali.

## Konfigurasi

| Pemboleh ubah | Fungsi |
|---|---|
| `CRAFTLAND_MCP_URL` | URL pelayan MCP Craftland (Streamable HTTP, kemudian SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Alternatif stdio. Command diutamakan jika kedua-duanya ditetapkan |
| `CRAFTLAND_PROJECT_DIR` | Folder projek yang mengandungi `Assets/`; mengaktifkan tool fail |
| `CRAFTLAND_DENY` | Nama tool dipisahkan koma untuk disembunyikan dan disekat |
| `CRAFTLAND_CACHE_TTL_MS` | Lalai `300000`; `0` mematikan cache |
| `CRAFTLAND_TIMEOUT_MS` | Lalai `600000` |

## Status

Proksi ini diliputi ujian automatik terhadap pelayan upstream tiruan. Ia **belum** disahkan hujung ke hujung pada pemasangan Craftland Studio sebenar. Jika anda menghadapi masalah, sila [buka isu](https://github.com/RezaAbangkuy/CraftLand-MCP/issues).

## Dokumentasi (Inggeris)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [llms.txt](../../llms.txt)

---

<div align="center">

Lesen MIT

</div>
