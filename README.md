# CraftLand-MCP

Proxy MCP untuk **craftland_studio**. Dia konek ke server Craftland yang asli, lalu
nge-copy **semua** tool, resource (`instructions://...`, `schema://...`) dan prompt-nya
secara otomatis saat jalan. Nggak ada schema yang ditulis manual, jadi kalau Craftland
nambah atau ngubah tool, proxy ini ikut otomatis.

Selain mirror, proxy nambah beberapa hal buat ngebut-in kerja (lihat [Fitur tambahan](#fitur-tambahan)).

## Fitur

- **Mirror penuh**: semua tool, resource, prompt, dan instructions server asli (saat ini 104 tool, daftar di bawah).
- **Auto-update**: notifikasi `list_changed` dari Craftland diteruskan, jadi tool baru langsung muncul.
- **Reconnect otomatis** kalau koneksi ke Craftland putus, lalu retry sekali.
- **Timeout panjang** (default 10 menit) buat tool lama seperti `game-build`.
- **`CRAFTLAND_DENY`**: sembunyiin dan blok tool tertentu (misal `asset-delete`).

## Fitur tambahan

| Tambahan | Fungsi |
|---|---|
| `proxy_batch` | Jalanin banyak tool call dalam **satu** request (berurutan, atau `parallel`). Berhenti di error pertama kecuali `stopOnError=false`. Maks 50 call. |
| `proxy_find_tools` | Cari tool by kata kunci / kategori (nama, deskripsi singkat, argumen wajib) tanpa harus muat 104 schema. Tanpa argumen: daftar kategori. |
| Cache baca | Hasil lookup statis (`entity-type-schemas-get`, `component-schema-get`, semua `eca-list-*` / `eca-get-*`, `scene-map-list`, `asset-supported-types`, dll) disimpan 5 menit. Tool yang kelihatan nulis (`create`, `update`, `delete`, `import`, `refresh`, `save`, `build`, ...) langsung ngosongin cache. Matiin: `CRAFTLAND_CACHE_TTL_MS=0`. |

Contoh `proxy_batch`:

```json
{
  "calls": [
    { "name": "asset-import", "arguments": { "sourcePaths": ["C:\\Downloads\\hero.fbx"], "directoryPath": "Assets/Models" } },
    { "name": "asset-refresh", "arguments": { "targets": ["Assets/Models"] } },
    { "name": "asset-list", "arguments": { "assetType": "mesh" } }
  ]
}
```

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
| `CRAFTLAND_DENY` | (opsional) tool yang disembunyikan + diblok, pisah koma, misal `asset-delete,fc-asset-registration-remove` |
| `CRAFTLAND_TIMEOUT_MS` | (opsional) timeout per call, default 600000 |
| `CRAFTLAND_CACHE_TTL_MS` | (opsional) umur cache baca, default 300000, `0` = mati |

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

## Daftar tool (104)

Ringkasan per kategori. Daftar ini snapshot; yang dipakai proxy selalu daftar asli dari Craftland saat start.
Pakai `proxy_find_tools` buat lihat deskripsi dan argumen lengkapnya.

### Asset (14)
| Tool | Fungsi |
|---|---|
| `asset-list` | List aset per tipe, dengan paginasi |
| `asset-get` | Ambil aset (scene / prefab / UI / timeline / .ac / .xbt) beserta entitasnya |
| `asset-open` | Buka aset lewat flow native editor |
| `asset-save` | Simpan satu aset |
| `asset-refresh` | Re-import aset/folder dari disk |
| `asset-import` | Import file/folder dari luar ke project |
| `asset-delete` | Hapus aset (tidak bisa di-undo) |
| `asset-set-property` | Set properti aset |
| `read-raw-asset` | Baca isi mentah file aset dari disk |
| `asset-supported-types` | Daftar tipe aset yang didukung project |
| `asset-library-categories` | Pohon kategori library bawaan (`lib://`) |
| `asset-store-categories` | Pohon kategori resource store |
| `asset-store-search` | Cari resource di store online |
| `asset-store-open` | Buka halaman detail resource store |

### Entitas & komponen (12)
| Tool | Fungsi |
|---|---|
| `asset-entity-create` | Buat entitas (UI / scene / prefab / .ac / timeline / .xbt), bisa nested |
| `asset-entity-get` | Ambil satu entitas (+ anak) |
| `asset-entity-search` | Cari/filter entitas (nama, tipe, parent, properti) |
| `asset-entity-update` | Update properti satu atau banyak entitas sekaligus |
| `asset-entity-update-components` | Set / tambah / hapus komponen entitas |
| `asset-entity-remove` | Hapus entitas |
| `asset-entity-clone` | Duplikat entitas (deep / shallow) |
| `asset-entity-get-bounding-box` | Bounding box lokal subtree entitas |
| `entity-eca-script-update` | Pasang / lepas script ECA dan FC di entitas |
| `entity-type-schemas-get` | Schema properti statis per tipe entitas |
| `component-list` | Daftar komponen terdaftar |
| `component-schema-get` | Schema properti satu komponen |

### Buat aset baru (11)
| Tool | Fungsi |
|---|---|
| `scene-create` | Scene baru dari base map |
| `ui-create` | UI baru |
| `material-create` | Material baru |
| `particle-create` | Aset partikel baru |
| `physics-material-create` | Physical Material (.phymat) |
| `playerdata-create` | PlayerData V2 (.pd) |
| `bodypart-create` | BodyPart config (.bpc) |
| `animationcontroller-create` | AnimationController (.ac) |
| `behavior-tree-create` | BehaviorTree (.xbt) |
| `timeline-create` | Timeline / Performance (.pfm) |
| `eca-create` | Script ECA baru (server / client) |

### Prefab (5)
| Tool | Fungsi |
|---|---|
| `prefab-create` | Prefab baru dari nol |
| `prefab-create-from-entity` | Prefab dari entitas yang sudah ada |
| `prefab-instantiate` | Pasang prefab ke scene / UI |
| `prefab-detach` | Lepas satu entitas dari link prefab |
| `prefab-detach-all` | Lepas seluruh subtree dari link prefab |

### Scene, kamera, UI (9)
| Tool | Fungsi |
|---|---|
| `scene-map-list` | Daftar base map (wajib sebelum `scene-create`) |
| `scene-ground-info` | Model tanah scene aktif |
| `scene-ground-height` | Tinggi tanah (Y) di posisi (x, z) |
| `scene-map-regions` | Region, landmark, dan rute map |
| `camera-get-state` | Posisi / orientasi kamera sekarang |
| `camera-set-state` | Set kamera |
| `camera-reset` | Reset kamera ke default |
| `camera-screenshot` | Screenshot scene dari kamera |
| `ui-snapshot` | Snapshot UI editor |

### Timeline (8)
| Tool | Fungsi |
|---|---|
| `timeline-get` | Baca seluruh tree timeline |
| `timeline-add-track` | Tambah track |
| `timeline-add-item` | Tambah item / keyframe ke track |
| `timeline-delete` | Hapus track dan/atau item |
| `timeline-describe-properties` | Deskripsi properti yang bisa diedit |
| `timeline-set-property` | Set properti track / item |
| `timeline-set-settings` | Set pengaturan timeline (frame rate, durasi, dll) |
| `timeline-save` | Simpan timeline ke disk |

### Behavior tree & definisi (5)
| Tool | Fungsi |
|---|---|
| `behavior-tree-list-node-templates` | Template node (Sequence, Selector, Wait, custom) |
| `definition-list` | List definisi milik project |
| `definition-get` | Detail satu definisi |
| `definition-upsert` | Buat / update definisi |
| `definition-delete` | Hapus definisi |

### ECA: katalog (12)
| Tool | Fungsi |
|---|---|
| `eca-list-actions` / `eca-get-action` | Daftar / detail aksi ECA |
| `eca-list-events` / `eca-get-event` | Daftar / detail event ECA |
| `eca-list-types` / `eca-get-type` | Daftar / detail tipe ECA |
| `eca-list-valuations` / `eca-get-valuation` | Daftar / detail fungsi nilai ECA |
| `eca-list-addable-components` | Komponen yang bisa ditambah ke tipe entitas |
| `eca-get-block-type` | Schema tipe block Blockly |
| `eca-block-config-list` / `eca-block-config-get` | Daftar / detail konfigurasi block |

### ECA: graph / script (17)
| Tool | Fungsi |
|---|---|
| `eca-graph-get` | Baca isi graph (block, variabel, fungsi) |
| `eca-graph-get-block` | Detail satu block + subtree |
| `eca-graph-add-block` | Tambah block |
| `eca-graph-remove-block` | Hapus block |
| `eca-graph-connect` / `eca-graph-disconnect` | Sambung / putus block |
| `eca-graph-set-field` | Set field block |
| `eca-graph-set-extra-state` | Ubah extraState block |
| `eca-graph-copy-blocks` / `eca-graph-paste-blocks` | Copy / paste block antar graph |
| `eca-graph-add-variable` / `eca-graph-remove-variable` / `eca-graph-list-variables` | Kelola variabel graph |
| `eca-graph-set-component-types` | Ubah componentTypes (tipe `this`) |
| `eca-graph-apply-operations` | Banyak operasi graph dalam satu load/save (paling cepat) |
| `eca-graph-recommend` | Kirim rekomendasi block ke flyout |
| `eca-check-export` | Cek export script |

### Registrasi FC (3)
| Tool | Fungsi |
|---|---|
| `fc-asset-registration-list` | List registrasi aset FC + tipe yang didukung |
| `fc-asset-registration-upsert` | Buat / update registrasi (ada `dryRun`) |
| `fc-asset-registration-remove` | Hapus registrasi (ada `dryRun`) |

### Game & editor (8)
| Tool | Fungsi |
|---|---|
| `game-build` | Build (compile + package) project |
| `game-console-get-logs` | Ambil log console editor |
| `game-console-add-log` | Tambah log (kategori `ai`) |
| `game-console-clear` | Bersihin console |
| `game-console-subscribe` | Nyalain / matiin streaming log |
| `modification-list-available` | Modul modifikasi yang bisa di-install |
| `modification-set-state` | Ubah state modul modifikasi |
| `requirement-intake-report` | Laporin requirement / bug ke layanan intake |

## Test

```bash
npm test
```

Test jalan pakai server palsu (`test/fake-upstream.js`): tool/resource ke-mirror, call
diteruskan, `CRAFTLAND_DENY`, cache, `proxy_batch`, dan `proxy_find_tools`.
