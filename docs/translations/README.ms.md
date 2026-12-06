<div align="center">

# CraftLand MCP

**Proksi MCP telus untuk Craftland Studio.**
Kurang pergi-balik. Kurang konteks. Semua alat masih ada.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | **Bahasa Melayu** | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP berada di antara ejen AI anda dengan pelayan MCP `craftland_studio`. Ia mencerminkan semua alat, sumber dan prompt, serta menambah pelaksanaan kelompok, carian alat, cache bacaan, alat fail dan diagnosis konsol, supaya ejen memerlukan lebih sedikit permintaan dan lebih sedikit konteks.

> Projek komuniti. CraftLand MCP bukan produk rasmi Garena dan tidak berkaitan dengan, atau disokong oleh, Garena.

> Terjemahan ini ringkas. Dokumentasi penuh dalam bahasa Inggeris; jika ada percanggahan, versi Inggeris diutamakan.

## Mengapa guna

| Tanpa proksi | Dengan CraftLand MCP |
|---|---|
| Satu panggilan alat bagi setiap pergi-balik | `CraftLand_batch` menjalankan sehingga 50 panggilan dalam satu permintaan |
| Ejen memuatkan kesemua 104 skema alat untuk mencari yang sesuai | `CraftLand_find_tools` mencari mengikut kata kunci atau kategori |
| Carian statik yang sama diulang | Cache bacaan menjawabnya selama lima minit; sebarang penulisan mengosongkan cache |
| Mengedit skrip pada cakera memerlukan editor ditutup | `CraftLand_write_asset` menyimpan, membuat sandaran, menulis, menyegar semula dan mengesahkan sementara editor kekal terbuka |
| Suntingan yang salah sukar dibatalkan | Versi sebelumnya disandarkan (50 yang terkini disimpan) dan `CraftLand_restore_asset` memulihkannya |
| Fail berubah selepas `git pull` | `CraftLand_sync_assets` mencarinya dan menyegarkannya dalam satu panggilan |
| Mencari di mana sesuatu digunakan | `CraftLand_search_assets` memulangkan fail dan baris |
| Mencari punca permainan rosak | `CraftLand_diagnose` membina, membaca konsol, mengumpulkan mesej berulang dan menunjukkan baris sumber yang dirujuk oleh setiap ralat |
| Alat yang merosakkan sentiasa boleh dicapai | `CRAFTLAND_DENY` menyembunyikan dan menyekat alat yang anda senaraikan, juga di dalam `CraftLand_batch` |

## Mula pantas

Memerlukan Node.js 20 atau lebih baharu dan git. Tidak perlu clone, tidak perlu `npm install`. Gantikan `PORT` dengan port pelayan MCP Craftland anda.

```bash
# 1. Semak sambungan (juga mengisi cache npx, jadi permulaan pertama dalam klien lebih pantas)
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. Tambah ke klien anda (contoh: Claude Code)
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Gantikan entri `craftland_studio` yang asal dengan proksi ini supaya alat tidak muncul dua kali. Untuk klien lain (Codex, Cursor, VS Code dan lain-lain), lihat [Setup dalam README Inggeris](../../README.md#setup).

### Minta AI anda pasangkan

Tidak mahu mengedit fail konfigurasi sendiri? Tampal prompt ini ke ejen AI anda (Claude Code, Codex, Cursor, ...) dan ia akan melakukan persediaan untuk anda.

```text
Pasangkan CraftLand MCP pada PC saya.
Repo: https://github.com/RezaAbangkuy/CraftLand-MCP

CARA BEKERJA
- Buat sendiri jika boleh. Jika tidak, pandu saya satu langkah bagi setiap mesej.
- Jawab ringkas. Sesuaikan arahan dengan OS saya.

LANGKAH
1. Pastikan Node.js 20+ dan Git telah dipasang.
2. Buka konfigurasi MCP aplikasi AI saya.
3. Ambil alamat daripada entri "craftland_studio" yang sedia ada.
   Jika tiada, tanya saya. Jangan meneka port.
4. Sandarkan konfigurasi, kemudian ikut bahagian "Install (for AI agents)" di
   https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
5. Gantikan entri "craftland_studio" sahaja, dan tetapkan:
   CRAFTLAND_PREFIX=on
   CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove
6. Jalankan doctor dan beritahu saya keputusannya.
7. Minta saya keluar dan buka semula aplikasi, kemudian cuba CraftLand_find_tools.

PERATURAN
- Jangan sentuh pelayan MCP lain.
- Jangan padam fail tanpa bertanya.
- Jangan sekali-kali paparkan token atau rahsia.
```

## Alat

Proksi mendedahkan setiap alat Craftland (**104**) serta **3** alat proksi (`CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose`) dan **4** alat fail (`CraftLand_write_asset`, `CraftLand_restore_asset`, `CraftLand_sync_assets`, `CraftLand_search_assets`), jumlahnya **111**. Alat fail hanya muncul apabila `CRAFTLAND_PROJECT_DIR` ditetapkan. Senarai penuh ada dalam [Katalog alat](../tools.md); satu jadual untuk kesemua 111 alat ada dalam [Indeks alat](../tool-index.md).

## Konfigurasi

| Pemboleh ubah | Fungsi |
|---|---|
| `CRAFTLAND_MCP_URL` | URL pelayan MCP Craftland (Streamable HTTP dicuba dahulu, kemudian SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Alternatif melalui stdio. Jika URL juga ditetapkan, arahan diutamakan |
| `CRAFTLAND_MCP_HEADERS` | Objek JSON untuk pengepala HTTP tambahan, contohnya token pengesahan. Mod URL sahaja |
| `CRAFTLAND_DENY` | Nama alat dipisahkan koma untuk disembunyikan dan disekat |
| `CRAFTLAND_TIMEOUT_MS` | Lalai `600000`; had masa bagi setiap panggilan, ditetapkan semula apabila pelayan melaporkan kemajuan |
| `CRAFTLAND_CACHE_TTL_MS` | Lalai `300000`; `0` mematikan cache |
| `CRAFTLAND_CONNECT_WAIT_MS` | Lalai `8000`; tempoh proksi menunggu Craftland semasa bermula. Selepas itu proksi tetap berfungsi (hanya alat `CraftLand_*` disenaraikan) dan terus mencuba semula di latar belakang. `0` menunggu dan gagal segera |
| `CRAFTLAND_HEARTBEAT_MS` | Lalai `15000`; selang ping kemajuan kepada klien semasa panggilan berjalan. `0` mematikannya |
| `CRAFTLAND_CREDIT` | Lalai `on`; `off` menyembunyikan kredit pencipta yang dipaparkan semasa runtime |
| `CRAFTLAND_PROJECT_DIR` | Folder projek yang mengandungi `Assets/`; mengaktifkan alat fail |
| `CRAFTLAND_LOG_DELAY_MS` | Lalai `1000`; masa menunggu sebelum ralat editor dibaca selepas penyegaran atau pembinaan |
| `CRAFTLAND_SEARCH_DIRS` | Folder projek tambahan yang turut dicari oleh `CraftLand_search_assets`. Asingkan dengan `;` di Windows, `:` di tempat lain |

Semua pilihan: [Configuration](../configuration.md).

## Status

Proksi ini diliputi ujian automatik yang dijalankan terhadap pelayan upstream olok-olok. Pengesahan **hujung ke hujung** pada pemasangan sebenar Craftland Studio **belum dibuat**. Jika anda menghadapi masalah, sila [buka issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) dalam Bahasa Indonesia atau bahasa Inggeris.

## Dokumentasi (dalam bahasa Inggeris)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Tool index](../tool-index.md) · [Search](../search.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [License](../../LICENSE) · [Notice](../../NOTICE) · [llms.txt](../../llms.txt)

---

<div align="center">

Berlesen Apache 2.0. Dicipta oleh RezaResduy ([@RezaAbangkuy](https://github.com/RezaAbangkuy)) bersama komuniti Craftland Indonesia. Sila kekalkan fail [LICENSE](../../LICENSE) dan [NOTICE](../../NOTICE) bersama setiap salinan dan fork.

</div>
