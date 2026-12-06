# Tool index

**English** | [Bahasa Indonesia](id/tool-index.md)

All 111 tools in one list, with where each one lives. For descriptions and arguments, follow the group link to the [Tool catalog](tools.md).

- **Proxy and file tools (7)** are written in this repository. The Code column names the source file, and `mirror` means the tool comes from the Craftland server. Their arguments are in [Configuration](configuration.md#proxy-tools) and [Configuration](configuration.md#file-tools), and `CraftLand_search_assets` also has [its own page](search.md). The four file tools are only listed when `CRAFTLAND_PROJECT_DIR` is set.
- **Craftland tools (104)** are not in this repository. The proxy reads them from the `craftland_studio` MCP server at startup and forwards them through `src/index.js`, so the real count can differ from this snapshot if Craftland adds or removes tools.
- Tools that can destroy data and are worth listing in `CRAFTLAND_DENY`: `asset-delete`, `fc-asset-registration-remove`, `game-console-clear`.

| # | Tool | Group | Code |
|---|---|---|---|
| 1 | `CraftLand_batch` | [Proxy tools](tools.md#proxy-tools-3) | `src/extras.js` |
| 2 | `CraftLand_find_tools` | [Proxy tools](tools.md#proxy-tools-3) | `src/extras.js` |
| 3 | `CraftLand_diagnose` | [Proxy tools](tools.md#proxy-tools-3) | `src/diagnose.js` |
| 4 | `CraftLand_write_asset` | [File tools](tools.md#file-tools-4) | `src/files.js` |
| 5 | `CraftLand_restore_asset` | [File tools](tools.md#file-tools-4) | `src/files.js` |
| 6 | `CraftLand_sync_assets` | [File tools](tools.md#file-tools-4) | `src/files.js` |
| 7 | `CraftLand_search_assets` | [File tools](tools.md#file-tools-4) | `src/search.js` |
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
| 22 | `asset-entity-create` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 23 | `asset-entity-get` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 24 | `asset-entity-search` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 25 | `asset-entity-update` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 26 | `asset-entity-update-components` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 27 | `asset-entity-remove` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 28 | `asset-entity-clone` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 29 | `asset-entity-get-bounding-box` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 30 | `entity-eca-script-update` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 31 | `entity-type-schemas-get` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 32 | `component-list` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 33 | `component-schema-get` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 34 | `scene-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 35 | `ui-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 36 | `material-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 37 | `particle-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 38 | `physics-material-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 39 | `playerdata-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 40 | `bodypart-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 41 | `animationcontroller-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 42 | `behavior-tree-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 43 | `timeline-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 44 | `eca-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 45 | `prefab-create` | [Prefabs](tools.md#prefabs-5) | mirror |
| 46 | `prefab-create-from-entity` | [Prefabs](tools.md#prefabs-5) | mirror |
| 47 | `prefab-instantiate` | [Prefabs](tools.md#prefabs-5) | mirror |
| 48 | `prefab-detach` | [Prefabs](tools.md#prefabs-5) | mirror |
| 49 | `prefab-detach-all` | [Prefabs](tools.md#prefabs-5) | mirror |
| 50 | `scene-map-list` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 51 | `scene-ground-info` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 52 | `scene-ground-height` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 53 | `scene-map-regions` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 54 | `camera-get-state` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 55 | `camera-set-state` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 56 | `camera-reset` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 57 | `camera-screenshot` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 58 | `ui-snapshot` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 59 | `timeline-get` | [Timeline](tools.md#timeline-8) | mirror |
| 60 | `timeline-add-track` | [Timeline](tools.md#timeline-8) | mirror |
| 61 | `timeline-add-item` | [Timeline](tools.md#timeline-8) | mirror |
| 62 | `timeline-delete` | [Timeline](tools.md#timeline-8) | mirror |
| 63 | `timeline-describe-properties` | [Timeline](tools.md#timeline-8) | mirror |
| 64 | `timeline-set-property` | [Timeline](tools.md#timeline-8) | mirror |
| 65 | `timeline-set-settings` | [Timeline](tools.md#timeline-8) | mirror |
| 66 | `timeline-save` | [Timeline](tools.md#timeline-8) | mirror |
| 67 | `behavior-tree-list-node-templates` | [Behavior tree and definitions](tools.md#behavior-tree-and-definitions-5) | mirror |
| 68 | `definition-list` | [Behavior tree and definitions](tools.md#behavior-tree-and-definitions-5) | mirror |
| 69 | `definition-get` | [Behavior tree and definitions](tools.md#behavior-tree-and-definitions-5) | mirror |
| 70 | `definition-upsert` | [Behavior tree and definitions](tools.md#behavior-tree-and-definitions-5) | mirror |
| 71 | `definition-delete` | [Behavior tree and definitions](tools.md#behavior-tree-and-definitions-5) | mirror |
| 72 | `eca-list-actions` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 73 | `eca-get-action` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 74 | `eca-list-events` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 75 | `eca-get-event` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 76 | `eca-list-types` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 77 | `eca-get-type` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 78 | `eca-list-valuations` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 79 | `eca-get-valuation` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 80 | `eca-list-addable-components` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 81 | `eca-get-block-type` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 82 | `eca-block-config-list` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 83 | `eca-block-config-get` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 84 | `eca-graph-get` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 85 | `eca-graph-get-block` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 86 | `eca-graph-add-block` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 87 | `eca-graph-remove-block` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 88 | `eca-graph-connect` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 89 | `eca-graph-disconnect` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 90 | `eca-graph-set-field` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 91 | `eca-graph-set-extra-state` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 92 | `eca-graph-copy-blocks` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 93 | `eca-graph-paste-blocks` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 94 | `eca-graph-add-variable` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 95 | `eca-graph-remove-variable` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 96 | `eca-graph-list-variables` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 97 | `eca-graph-set-component-types` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 98 | `eca-graph-apply-operations` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 99 | `eca-graph-recommend` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 100 | `eca-check-export` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 101 | `fc-asset-registration-list` | [FC registration](tools.md#fc-registration-3) | mirror |
| 102 | `fc-asset-registration-upsert` | [FC registration](tools.md#fc-registration-3) | mirror |
| 103 | `fc-asset-registration-remove` | [FC registration](tools.md#fc-registration-3) | mirror |
| 104 | `game-build` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 105 | `game-console-get-logs` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 106 | `game-console-add-log` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 107 | `game-console-clear` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 108 | `game-console-subscribe` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 109 | `modification-list-available` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 110 | `modification-set-state` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 111 | `requirement-intake-report` | [Game and editor](tools.md#game-and-editor-8) | mirror |
