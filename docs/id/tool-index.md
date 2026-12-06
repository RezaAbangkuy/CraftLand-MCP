# Indeks tool

[English](../tool-index.md) | **Bahasa Indonesia**

Semua 111 tool dalam satu daftar, beserta letaknya. Untuk deskripsi dan argumen, ikuti link kelompoknya ke [Katalog tool](tools.md).

- **Nama.** Semua tool ditulis dengan awalan `CraftLand_`. Itu nama yang dilihat client kalau `CRAFTLAND_PREFIX=on` ([Konfigurasi](configuration.md#awalan-nama-tool)). Dengan default (`off`), client melihat nama polos tool mirror, misalnya `asset-list` dan bukan `CraftLand_asset-list`. Awalan ini cuma mengubah nama yang dilihat client; proxy dan Craftland tetap memakai nama polosnya.
- **Tool proxy dan tool file (7)** ditulis di repository ini. Kolom Kode menyebut file source-nya, dan `mirror` berarti tool-nya berasal dari server Craftland. Argumennya ada di [Konfigurasi](configuration.md#tool-proxy) dan [Konfigurasi](configuration.md#tool-file), dan `CraftLand_search_assets` juga punya [halaman sendiri](../search.md). Empat tool file hanya tampil kalau `CRAFTLAND_PROJECT_DIR` diisi.
- **Tool Craftland (104)** tidak ada di repository ini. Proxy membacanya dari server MCP `craftland_studio` saat start dan meneruskannya lewat `src/index.js`, jadi jumlah aslinya bisa berbeda dari snapshot ini kalau Craftland menambah atau mengurangi tool.
- Tool yang bisa menghapus data dan layak dimasukkan ke `CRAFTLAND_DENY`: `CraftLand_asset-delete`, `CraftLand_fc-asset-registration-remove`, `CraftLand_game-console-clear`. Kalau awalan aktif, `CRAFTLAND_DENY` menerima kedua bentuk (`asset-delete` atau `CraftLand_asset-delete`).

| # | Tool | Kelompok | Kode |
|---|---|---|---|
| 1 | `CraftLand_batch` | [Tool proxy](tools.md#tool-proxy-3) | `src/extras.js` |
| 2 | `CraftLand_find_tools` | [Tool proxy](tools.md#tool-proxy-3) | `src/extras.js` |
| 3 | `CraftLand_diagnose` | [Tool proxy](tools.md#tool-proxy-3) | `src/diagnose.js` |
| 4 | `CraftLand_write_asset` | [Tool file](tools.md#tool-file-4) | `src/files.js` |
| 5 | `CraftLand_restore_asset` | [Tool file](tools.md#tool-file-4) | `src/files.js` |
| 6 | `CraftLand_sync_assets` | [Tool file](tools.md#tool-file-4) | `src/files.js` |
| 7 | `CraftLand_search_assets` | [Tool file](tools.md#tool-file-4) | `src/search.js` |
| 8 | `CraftLand_asset-list` | [Asset](tools.md#asset-14) | mirror |
| 9 | `CraftLand_asset-get` | [Asset](tools.md#asset-14) | mirror |
| 10 | `CraftLand_asset-open` | [Asset](tools.md#asset-14) | mirror |
| 11 | `CraftLand_asset-save` | [Asset](tools.md#asset-14) | mirror |
| 12 | `CraftLand_asset-refresh` | [Asset](tools.md#asset-14) | mirror |
| 13 | `CraftLand_asset-import` | [Asset](tools.md#asset-14) | mirror |
| 14 | `CraftLand_asset-delete` | [Asset](tools.md#asset-14) | mirror |
| 15 | `CraftLand_asset-set-property` | [Asset](tools.md#asset-14) | mirror |
| 16 | `CraftLand_read-raw-asset` | [Asset](tools.md#asset-14) | mirror |
| 17 | `CraftLand_asset-supported-types` | [Asset](tools.md#asset-14) | mirror |
| 18 | `CraftLand_asset-library-categories` | [Asset](tools.md#asset-14) | mirror |
| 19 | `CraftLand_asset-store-categories` | [Asset](tools.md#asset-14) | mirror |
| 20 | `CraftLand_asset-store-search` | [Asset](tools.md#asset-14) | mirror |
| 21 | `CraftLand_asset-store-open` | [Asset](tools.md#asset-14) | mirror |
| 22 | `CraftLand_asset-entity-create` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 23 | `CraftLand_asset-entity-get` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 24 | `CraftLand_asset-entity-search` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 25 | `CraftLand_asset-entity-update` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 26 | `CraftLand_asset-entity-update-components` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 27 | `CraftLand_asset-entity-remove` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 28 | `CraftLand_asset-entity-clone` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 29 | `CraftLand_asset-entity-get-bounding-box` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 30 | `CraftLand_entity-eca-script-update` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 31 | `CraftLand_entity-type-schemas-get` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 32 | `CraftLand_component-list` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 33 | `CraftLand_component-schema-get` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 34 | `CraftLand_scene-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 35 | `CraftLand_ui-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 36 | `CraftLand_material-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 37 | `CraftLand_particle-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 38 | `CraftLand_physics-material-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 39 | `CraftLand_playerdata-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 40 | `CraftLand_bodypart-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 41 | `CraftLand_animationcontroller-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 42 | `CraftLand_behavior-tree-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 43 | `CraftLand_timeline-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 44 | `CraftLand_eca-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 45 | `CraftLand_prefab-create` | [Prefab](tools.md#prefab-5) | mirror |
| 46 | `CraftLand_prefab-create-from-entity` | [Prefab](tools.md#prefab-5) | mirror |
| 47 | `CraftLand_prefab-instantiate` | [Prefab](tools.md#prefab-5) | mirror |
| 48 | `CraftLand_prefab-detach` | [Prefab](tools.md#prefab-5) | mirror |
| 49 | `CraftLand_prefab-detach-all` | [Prefab](tools.md#prefab-5) | mirror |
| 50 | `CraftLand_scene-map-list` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 51 | `CraftLand_scene-ground-info` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 52 | `CraftLand_scene-ground-height` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 53 | `CraftLand_scene-map-regions` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 54 | `CraftLand_camera-get-state` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 55 | `CraftLand_camera-set-state` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 56 | `CraftLand_camera-reset` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 57 | `CraftLand_camera-screenshot` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 58 | `CraftLand_ui-snapshot` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 59 | `CraftLand_timeline-get` | [Timeline](tools.md#timeline-8) | mirror |
| 60 | `CraftLand_timeline-add-track` | [Timeline](tools.md#timeline-8) | mirror |
| 61 | `CraftLand_timeline-add-item` | [Timeline](tools.md#timeline-8) | mirror |
| 62 | `CraftLand_timeline-delete` | [Timeline](tools.md#timeline-8) | mirror |
| 63 | `CraftLand_timeline-describe-properties` | [Timeline](tools.md#timeline-8) | mirror |
| 64 | `CraftLand_timeline-set-property` | [Timeline](tools.md#timeline-8) | mirror |
| 65 | `CraftLand_timeline-set-settings` | [Timeline](tools.md#timeline-8) | mirror |
| 66 | `CraftLand_timeline-save` | [Timeline](tools.md#timeline-8) | mirror |
| 67 | `CraftLand_behavior-tree-list-node-templates` | [Behavior tree dan definisi](tools.md#behavior-tree-dan-definisi-5) | mirror |
| 68 | `CraftLand_definition-list` | [Behavior tree dan definisi](tools.md#behavior-tree-dan-definisi-5) | mirror |
| 69 | `CraftLand_definition-get` | [Behavior tree dan definisi](tools.md#behavior-tree-dan-definisi-5) | mirror |
| 70 | `CraftLand_definition-upsert` | [Behavior tree dan definisi](tools.md#behavior-tree-dan-definisi-5) | mirror |
| 71 | `CraftLand_definition-delete` | [Behavior tree dan definisi](tools.md#behavior-tree-dan-definisi-5) | mirror |
| 72 | `CraftLand_eca-list-actions` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 73 | `CraftLand_eca-get-action` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 74 | `CraftLand_eca-list-events` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 75 | `CraftLand_eca-get-event` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 76 | `CraftLand_eca-list-types` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 77 | `CraftLand_eca-get-type` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 78 | `CraftLand_eca-list-valuations` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 79 | `CraftLand_eca-get-valuation` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 80 | `CraftLand_eca-list-addable-components` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 81 | `CraftLand_eca-get-block-type` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 82 | `CraftLand_eca-block-config-list` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 83 | `CraftLand_eca-block-config-get` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 84 | `CraftLand_eca-graph-get` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 85 | `CraftLand_eca-graph-get-block` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 86 | `CraftLand_eca-graph-add-block` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 87 | `CraftLand_eca-graph-remove-block` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 88 | `CraftLand_eca-graph-connect` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 89 | `CraftLand_eca-graph-disconnect` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 90 | `CraftLand_eca-graph-set-field` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 91 | `CraftLand_eca-graph-set-extra-state` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 92 | `CraftLand_eca-graph-copy-blocks` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 93 | `CraftLand_eca-graph-paste-blocks` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 94 | `CraftLand_eca-graph-add-variable` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 95 | `CraftLand_eca-graph-remove-variable` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 96 | `CraftLand_eca-graph-list-variables` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 97 | `CraftLand_eca-graph-set-component-types` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 98 | `CraftLand_eca-graph-apply-operations` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 99 | `CraftLand_eca-graph-recommend` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 100 | `CraftLand_eca-check-export` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 101 | `CraftLand_fc-asset-registration-list` | [Registrasi FC](tools.md#registrasi-fc-3) | mirror |
| 102 | `CraftLand_fc-asset-registration-upsert` | [Registrasi FC](tools.md#registrasi-fc-3) | mirror |
| 103 | `CraftLand_fc-asset-registration-remove` | [Registrasi FC](tools.md#registrasi-fc-3) | mirror |
| 104 | `CraftLand_game-build` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 105 | `CraftLand_game-console-get-logs` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 106 | `CraftLand_game-console-add-log` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 107 | `CraftLand_game-console-clear` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 108 | `CraftLand_game-console-subscribe` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 109 | `CraftLand_modification-list-available` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 110 | `CraftLand_modification-set-state` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 111 | `CraftLand_requirement-intake-report` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
