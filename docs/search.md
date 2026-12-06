# CraftLand_search_assets

Read-only search under `Assets/` on disk. / Pencarian hanya-baca di `Assets/` di disk.

| Argument | English | Bahasa Indonesia |
|---|---|---|
| `query` | Text inside files | Teks di dalam file |
| `name` | Part of the path or file name | Potongan path atau nama file |
| `ext` | One extension, e.g. `fcg` | Satu ekstensi, misalnya `fcg` |
| `days` | Changed in the last N days | Diubah dalam N hari terakhir |
| `sort` | `path` (default) or `recent` (default with `days`) | `path` (default) atau `recent` (default kalau ada `days`) |
| `project` | Only projects whose folder name contains this (the full path when two projects share a folder name) | Hanya project yang nama foldernya mengandung ini (path lengkap kalau dua project senama folder) |
| `limit` | Max results, default `50` | Maksimal hasil, default `50` |

Give at least one of `query`, `name`, `ext` or `days`. / Isi minimal salah satu dari `query`, `name`, `ext`, atau `days`.

## Several projects / Banyak project

Set `CRAFTLAND_SEARCH_DIRS` next to `CRAFTLAND_PROJECT_DIR`. Each entry is a project folder (it contains `Assets/`) or a folder that holds several projects one level down. Separate entries with `;` on Windows and `:` on macOS and Linux. These folders are only searched; the write tools stay in `CRAFTLAND_PROJECT_DIR`.

Isi `CRAFTLAND_SEARCH_DIRS` di samping `CRAFTLAND_PROJECT_DIR`. Tiap entri adalah folder project (berisi `Assets/`) atau folder yang menampung beberapa project satu tingkat di bawahnya. Pisahkan entri dengan `;` di Windows dan `:` di macOS dan Linux. Folder ini hanya dicari; tool tulis tetap di `CRAFTLAND_PROJECT_DIR`.

```json
"env": {
  "CRAFTLAND_PROJECT_DIR": "D:\\Craftland\\MapA",
  "CRAFTLAND_SEARCH_DIRS": "D:\\Craftland;E:\\Backup\\MapLama"
}
```

## Dates / Tanggal

Dates are the file's modification time on disk. Copying, unzipping or `git clone` can reset it. / Tanggal diambil dari waktu ubah file di disk. Copy, unzip, atau `git clone` bisa me-reset nilainya.
