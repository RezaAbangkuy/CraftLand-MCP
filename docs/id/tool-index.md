# Indeks tool

[English](../tool-index.md) | **Bahasa Indonesia**

Semua 111 tool dalam satu daftar, beserta letaknya. Untuk deskripsi dan argumen, ikuti link kelompoknya ke [Katalog tool](tools.md).

- **Tool proxy dan tool file (7)** ditulis di repository ini. Kolom Kode menyebut file source-nya, dan `mirror` berarti tool-nya berasal dari server Craftland. Argumennya ada di [Konfigurasi](configuration.md#tool-proxy) dan [Konfigurasi](configuration.md#tool-file), dan `CraftLand_search_assets` juga punya [halaman sendiri](../search.md). Empat tool file hanya tampil kalau `CRAFTLAND_PROJECT_DIR` diisi.
- **Tool Craftland (104)** tidak ada di repository ini. Proxy membacanya dari server MCP `craftland_studio` saat start dan meneruskannya lewat `src/index.js`, jadi jumlah aslinya bisa berbeda dari snapshot ini kalau Craftland menambah atau mengurangi tool.
- Tool yang bisa menghapus data dan layak dimasukkan ke `CRAFTLAND_DENY`: `asset-delete`, `fc-asset-registration-remove`, `game-console-clear`.

| # | Tool | Kelompok | Kode |
|---|---|---|---|
| 1 | `CraftLand_batch` | [Tool proxy](tools.md#tool-proxy-3) | `src/extras.js` |
| 2 | `CraftLand_find_tools` | [Tool proxy](tools.md#tool-proxy-3) | `src/extras.js` |
| 3 | `CraftLand_diagnose` | [Tool proxy](tools.md#tool-proxy-3) | `src/diagnose.js` |
| 4 | `CraftLand_write_asset` | [Tool file](tools.md#tool-file-4) | `src/files.js` |
| 5 | `CraftLand_restore_asset` | [Tool file](tools.md#tool-file-4) | `src/files.js` |
| 6 | `CraftLand_sync_assets` | [Tool file](tools.md#tool-file-4) | `src/files.js` |
| 7 | `CraftLand_search_assets` | [Tool file](tools.md#tool-file-4) | `src/search.js` |
| 8 | `asset-list` | [Asset](tools.md#asset-14) | mirror |
| 9 | `asset-get` | [Asset](tools.md#asset-14) | mirror |
| 10 | `asset-open` | [Asset](tools.md#asset-14) | mirror |
| 11 | `asset-save` | [Asset](tools.md#asset-14) | mirror |
| 12 | `asset-refresh` | [Asset](tools.md#asset-14) | mirror |
| 13 | `asset-import` | [Asset](tools.md#asset-14) | mirror |
| 14 | `asset-delete` | [Asset](tools.md#asset-14) | mirror |
| 15 | `asset-set-property` | [Asset](tools.md#asset-14) | mirror |
| 16 | `read-raw-asset` | [Asset](tools.md#asset-14) | mirror |
| 17 | `asset-supported-types` | [Asset](tools.md#asset-14) | mirror |
| 18 | `asset-library-categories` | [Asset](tools.md#asset-14) | mirror |
| 19 | `asset-store-categories` | [Asset](tools.md#asset-14) | mirror |
| 20 | `asset-store-search` | [Asset](tools.md#asset-14) | mirror |
| 21 | `asset-store-open` | [Asset](tools.md#asset-14) | mirror |
| 22 | `asset-entity-create` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 23 | `asset-entity-get` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 24 | `asset-entity-search` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 25 | `asset-entity-update` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 26 | `asset-entity-update-components` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 27 | `asset-entity-remove` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 28 | `asset-entity-clone` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 29 | `asset-entity-get-bounding-box` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 30 | `entity-eca-script-update` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 31 | `entity-type-schemas-get` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 32 | `component-list` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 33 | `component-schema-get` | [Entitas dan komponen](tools.md#entitas-dan-komponen-12) | mirror |
| 34 | `scene-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 35 | `ui-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 36 | `material-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 37 | `particle-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 38 | `physics-material-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 39 | `playerdata-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 40 | `bodypart-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 41 | `animationcontroller-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 42 | `behavior-tree-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 43 | `timeline-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 44 | `eca-create` | [Buat aset baru](tools.md#buat-aset-baru-11) | mirror |
| 45 | `prefab-create` | [Prefab](tools.md#prefab-5) | mirror |
| 46 | `prefab-create-from-entity` | [Prefab](tools.md#prefab-5) | mirror |
| 47 | `prefab-instantiate` | [Prefab](tools.md#prefab-5) | mirror |
| 48 | `prefab-detach` | [Prefab](tools.md#prefab-5) | mirror |
| 49 | `prefab-detach-all` | [Prefab](tools.md#prefab-5) | mirror |
| 50 | `scene-map-list` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 51 | `scene-ground-info` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 52 | `scene-ground-height` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 53 | `scene-map-regions` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 54 | `camera-get-state` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 55 | `camera-set-state` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 56 | `camera-reset` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 57 | `camera-screenshot` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 58 | `ui-snapshot` | [Scene, kamera, UI](tools.md#scene-kamera-ui-9) | mirror |
| 59 | `timeline-get` | [Timeline](tools.md#timeline-8) | mirror |
| 60 | `timeline-add-track` | [Timeline](tools.md#timeline-8) | mirror |
| 61 | `timeline-add-item` | [Timeline](tools.md#timeline-8) | mirror |
| 62 | `timeline-delete` | [Timeline](tools.md#timeline-8) | mirror |
| 63 | `timeline-describe-properties` | [Timeline](tools.md#timeline-8) | mirror |
| 64 | `timeline-set-property` | [Timeline](tools.md#timeline-8) | mirror |
| 65 | `timeline-set-settings` | [Timeline](tools.md#timeline-8) | mirror |
| 66 | `timeline-save` | [Timeline](tools.md#timeline-8) | mirror |
| 67 | `behavior-tree-list-node-templates` | [Behavior tree dan definisi](tools.md#behavior-tree-dan-definisi-5) | mirror |
| 68 | `definition-list` | [Behavior tree dan definisi](tools.md#behavior-tree-dan-definisi-5) | mirror |
| 69 | `definition-get` | [Behavior tree dan definisi](tools.md#behavior-tree-dan-definisi-5) | mirror |
| 70 | `definition-upsert` | [Behavior tree dan definisi](tools.md#behavior-tree-dan-definisi-5) | mirror |
| 71 | `definition-delete` | [Behavior tree dan definisi](tools.md#behavior-tree-dan-definisi-5) | mirror |
| 72 | `eca-list-actions` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 73 | `eca-get-action` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 74 | `eca-list-events` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 75 | `eca-get-event` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 76 | `eca-list-types` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 77 | `eca-get-type` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 78 | `eca-list-valuations` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 79 | `eca-get-valuation` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 80 | `eca-list-addable-components` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 81 | `eca-get-block-type` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 82 | `eca-block-config-list` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 83 | `eca-block-config-get` | [Katalog ECA](tools.md#katalog-eca-12) | mirror |
| 84 | `eca-graph-get` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 85 | `eca-graph-get-block` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 86 | `eca-graph-add-block` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 87 | `eca-graph-remove-block` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 88 | `eca-graph-connect` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 89 | `eca-graph-disconnect` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 90 | `eca-graph-set-field` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 91 | `eca-graph-set-extra-state` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 92 | `eca-graph-copy-blocks` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 93 | `eca-graph-paste-blocks` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 94 | `eca-graph-add-variable` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 95 | `eca-graph-remove-variable` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 96 | `eca-graph-list-variables` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 97 | `eca-graph-set-component-types` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 98 | `eca-graph-apply-operations` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 99 | `eca-graph-recommend` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 100 | `eca-check-export` | [Graph dan script ECA](tools.md#graph-dan-script-eca-17) | mirror |
| 101 | `fc-asset-registration-list` | [Registrasi FC](tools.md#registrasi-fc-3) | mirror |
| 102 | `fc-asset-registration-upsert` | [Registrasi FC](tools.md#registrasi-fc-3) | mirror |
| 103 | `fc-asset-registration-remove` | [Registrasi FC](tools.md#registrasi-fc-3) | mirror |
| 104 | `game-build` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 105 | `game-console-get-logs` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 106 | `game-console-add-log` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 107 | `game-console-clear` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 108 | `game-console-subscribe` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 109 | `modification-list-available` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 110 | `modification-set-state` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
| 111 | `requirement-intake-report` | [Game dan editor](tools.md#game-dan-editor-8) | mirror |
