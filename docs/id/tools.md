# Katalog tool

[English](../tools.md) | **Bahasa Indonesia**

Semua tool di bagian Craftland di bawah ini di-mirror dari server MCP `craftland_studio` (104 saat dokumen ini ditulis). Proxy menambahkan tool miliknya sendiri di atasnya. Halaman ini hanya snapshot: proxy selalu menyajikan daftar terbaru yang dibaca dari Craftland saat start. Pakai `CraftLand_find_tools` untuk melihat deskripsi dan argumen wajib yang terkini. Untuk satu tabel berisi semua tool beserta letaknya, lihat [Indeks tool](tool-index.md).

- [Tool proxy](#tool-proxy-3) · [Tool file](#tool-file-4)
- [Asset](#asset-14) · [Entitas dan komponen](#entitas-dan-komponen-12) · [Buat aset baru](#buat-aset-baru-11) · [Prefab](#prefab-5)
- [Scene, kamera, UI](#scene-kamera-ui-9) · [Timeline](#timeline-8) · [Behavior tree dan definisi](#behavior-tree-dan-definisi-5)
- [Katalog ECA](#katalog-eca-12) · [Graph dan script ECA](#graph-dan-script-eca-17)
- [Registrasi FC](#registrasi-fc-3) · [Game dan editor](#game-dan-editor-8)

## Tool proxy (3)

| Tool | Keterangan |
|---|---|
| `CraftLand_batch` | Jalankan sampai 50 tool call dalam satu request, berurutan atau paralel. Berhenti di error pertama kecuali `stopOnError` bernilai `false`. |
| `CraftLand_find_tools` | Cari katalog berdasarkan kata kunci atau kategori. Mengembalikan nama, deskripsi singkat, dan argumen wajib. |
| `CraftLand_diagnose` | Cari tahu apa yang rusak: build opsional, lalu baca console editor, kelompokkan pesan yang berulang, tunjuk file dan baris di `Assets/` beserta source di sekitarnya, screenshot opsional. Tidak menjalankan game. |

Argumen dan perilakunya dijelaskan di [Konfigurasi](configuration.md#tool-proxy).

## Tool file (4)

| Tool | Keterangan |
|---|---|
| `CraftLand_write_asset` | Edit aset teks di disk selagi editor tetap terbuka: simpan, backup, tulis, refresh, verifikasi, laporkan error editor. Menerima `content` atau `edits` yang cocok persis. |
| `CraftLand_restore_asset` | Kembalikan file dari backup (default terbaru) lalu refresh. `list` menampilkan versinya. |
| `CraftLand_sync_assets` | Refresh semua file di `Assets/` yang berubah di disk sejak sync terakhir, dalam satu call. |
| `CraftLand_search_assets` | Cari file di `Assets/` di disk, di subfolder mana pun, lewat potongan path (`name`) atau ekstensi (`ext`), atau cari teks di dalamnya (`query`, hasilnya `path:baris`). Hanya baca. |

Hanya ditampilkan kalau `CRAFTLAND_PROJECT_DIR` diisi. Argumen dan aturan keamanannya ada di [Konfigurasi](configuration.md#tool-file). Tool ini tidak bisa dibungkus di dalam `CraftLand_batch`.

## Asset (14)

| Tool | Keterangan |
|---|---|
| `asset-list` | List aset per tipe, dengan paginasi |
| `asset-get` | Ambil aset (scene, prefab, UI, timeline, .ac, .xbt) beserta entitasnya |
| `asset-open` | Buka aset lewat flow native editor |
| `asset-save` | Simpan satu aset |
| `asset-refresh` | Re-import aset atau folder dari disk |
| `asset-import` | Import file atau folder dari luar ke project |
| `asset-delete` | Hapus aset (tidak bisa di-undo) |
| `asset-set-property` | Set properti aset |
| `read-raw-asset` | Baca isi mentah file aset dari disk |
| `asset-supported-types` | Daftar tipe aset yang didukung project |
| `asset-library-categories` | Pohon kategori library bawaan (`lib://`) |
| `asset-store-categories` | Pohon kategori resource store |
| `asset-store-search` | Cari resource di store online |
| `asset-store-open` | Buka halaman detail resource store |

## Entitas dan komponen (12)

| Tool | Keterangan |
|---|---|
| `asset-entity-create` | Buat entitas di aset UI, scene, prefab, .ac, timeline, atau .xbt, termasuk anak bersarang |
| `asset-entity-get` | Ambil satu entitas, opsional beserta anaknya |
| `asset-entity-search` | Cari dan filter entitas berdasarkan nama, tipe, parent, atau properti |
| `asset-entity-update` | Update properti satu atau banyak entitas dalam satu call |
| `asset-entity-update-components` | Ganti, tambah, atau hapus komponen entitas |
| `asset-entity-remove` | Hapus entitas |
| `asset-entity-clone` | Duplikat entitas, deep atau shallow |
| `asset-entity-get-bounding-box` | Bounding box lokal subtree entitas |
| `entity-eca-script-update` | Pasang atau lepas script ECA dan FC di entitas |
| `entity-type-schemas-get` | Schema properti statis per tipe entitas |
| `component-list` | Daftar komponen terdaftar |
| `component-schema-get` | Schema properti satu komponen |

## Buat aset baru (11)

| Tool | Keterangan |
|---|---|
| `scene-create` | Scene baru dari base map |
| `ui-create` | Aset UI baru |
| `material-create` | Material baru |
| `particle-create` | Aset partikel baru |
| `physics-material-create` | Physical Material (.phymat) baru |
| `playerdata-create` | PlayerData V2 (.pd) baru |
| `bodypart-create` | BodyPart config (.bpc) baru |
| `animationcontroller-create` | AnimationController (.ac) baru |
| `behavior-tree-create` | BehaviorTree (.xbt) baru |
| `timeline-create` | Timeline / Performance (.pfm) baru |
| `eca-create` | Script ECA baru (server atau client) |

## Prefab (5)

| Tool | Keterangan |
|---|---|
| `prefab-create` | Buat prefab baru dari nol |
| `prefab-create-from-entity` | Buat prefab dari entitas yang sudah ada |
| `prefab-instantiate` | Pasang prefab ke scene atau UI |
| `prefab-detach` | Lepas satu entitas dari link prefab |
| `prefab-detach-all` | Lepas seluruh subtree dari link prefab |

## Scene, kamera, UI (9)

| Tool | Keterangan |
|---|---|
| `scene-map-list` | Daftar base map (wajib sebelum `scene-create`) |
| `scene-ground-info` | Model tanah scene aktif |
| `scene-ground-height` | Tinggi tanah (Y) di posisi (x, z) |
| `scene-map-regions` | Region, landmark, dan rute map |
| `camera-get-state` | Posisi dan orientasi kamera sekarang |
| `camera-set-state` | Set kamera |
| `camera-reset` | Reset kamera ke default |
| `camera-screenshot` | Screenshot scene dari kamera |
| `ui-snapshot` | Snapshot UI editor |

## Timeline (8)

| Tool | Keterangan |
|---|---|
| `timeline-get` | Baca seluruh tree timeline |
| `timeline-add-track` | Tambah track |
| `timeline-add-item` | Tambah item atau keyframe ke track |
| `timeline-delete` | Hapus track dan/atau item |
| `timeline-describe-properties` | Deskripsi properti node yang bisa diedit |
| `timeline-set-property` | Set properti track atau item |
| `timeline-set-settings` | Set pengaturan timeline (frame rate, mode durasi, dan lainnya) |
| `timeline-save` | Simpan timeline ke disk |

## Behavior tree dan definisi (5)

| Tool | Keterangan |
|---|---|
| `behavior-tree-list-node-templates` | Template node (Sequence, Selector, Wait, custom) |
| `definition-list` | List definisi milik project |
| `definition-get` | Ambil satu definisi |
| `definition-upsert` | Buat atau update definisi |
| `definition-delete` | Hapus definisi |

## Katalog ECA (12)

| Tool | Keterangan |
|---|---|
| `eca-list-actions`, `eca-get-action` | Daftar / detail aksi ECA |
| `eca-list-events`, `eca-get-event` | Daftar / detail event ECA |
| `eca-list-types`, `eca-get-type` | Daftar / detail tipe ECA |
| `eca-list-valuations`, `eca-get-valuation` | Daftar / detail fungsi valuation ECA |
| `eca-list-addable-components` | Komponen yang bisa ditambah ke tipe entitas |
| `eca-get-block-type` | Schema tipe block Blockly |
| `eca-block-config-list`, `eca-block-config-get` | Daftar / detail konfigurasi block |

## Graph dan script ECA (17)

| Tool | Keterangan |
|---|---|
| `eca-graph-get` | Baca graph (block, variabel, fungsi) |
| `eca-graph-get-block` | Satu block beserta subtree-nya |
| `eca-graph-add-block` | Tambah block |
| `eca-graph-remove-block` | Hapus block |
| `eca-graph-connect`, `eca-graph-disconnect` | Sambung / putus block |
| `eca-graph-set-field` | Set field block |
| `eca-graph-set-extra-state` | Ubah extraState block |
| `eca-graph-copy-blocks`, `eca-graph-paste-blocks` | Copy / paste block antar graph |
| `eca-graph-add-variable`, `eca-graph-remove-variable`, `eca-graph-list-variables` | Kelola variabel graph |
| `eca-graph-set-component-types` | Ubah tipe komponen `this` |
| `eca-graph-apply-operations` | Banyak operasi graph dengan sekali load dan save (cara tercepat mengedit graph) |
| `eca-graph-recommend` | Kirim rekomendasi block ke flyout |
| `eca-check-export` | Cek export script |

## Registrasi FC (3)

| Tool | Keterangan |
|---|---|
| `fc-asset-registration-list` | List registrasi aset FC dan tipe yang didukung |
| `fc-asset-registration-upsert` | Buat atau update registrasi (mendukung `dryRun`) |
| `fc-asset-registration-remove` | Hapus registrasi (mendukung `dryRun`) |

## Game dan editor (8)

| Tool | Keterangan |
|---|---|
| `game-build` | Build (compile dan package) project |
| `game-console-get-logs` | Ambil log console editor |
| `game-console-add-log` | Tambah entri log (kategori `ai`) |
| `game-console-clear` | Bersihkan console |
| `game-console-subscribe` | Nyalakan atau matikan streaming log real-time |
| `modification-list-available` | Daftar modul modifikasi yang bisa di-install |
| `modification-set-state` | Ubah state modul modifikasi |
| `requirement-intake-report` | Laporkan requirement produk atau bug ke layanan intake |
