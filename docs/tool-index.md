# Tool index

**English** | [Bahasa Indonesia](id/tool-index.md)

All 111 tools in one list, with where each one lives. For descriptions and arguments, follow the group link to the [Tool catalog](tools.md).

- **Names.** Every tool is listed with the `CraftLand_` prefix. That is the name your client sees when `CRAFTLAND_PREFIX=on` ([Configuration](configuration.md#tool-name-prefix)). With the default (`off`) the client sees the bare name of a mirrored tool, for example `asset-list` instead of `CraftLand_asset-list`. The prefix only changes the name the client sees; the proxy and Craftland still use the bare name.
- **Proxy and file tools (7)** are written in this repository. The Code column names the source file, and `mirror` means the tool comes from the Craftland server. Their arguments are in [Configuration](configuration.md#proxy-tools) and [Configuration](configuration.md#file-tools), and `CraftLand_search_assets` also has [its own page](search.md). The four file tools are only listed when `CRAFTLAND_PROJECT_DIR` is set.
- **Craftland tools (104)** are not in this repository. The proxy reads them from the `craftland_studio` MCP server at startup and forwards them through `src/index.js`, so the real count can differ from this snapshot if Craftland adds or removes tools.
- Tools that can destroy data and are worth listing in `CRAFTLAND_DENY`: `CraftLand_asset-delete`, `CraftLand_fc-asset-registration-remove`, `CraftLand_game-console-clear`. With the prefix on, `CRAFTLAND_DENY` accepts both forms (`asset-delete` or `CraftLand_asset-delete`).

| # | Tool | Group | Code |
|---|---|---|---|
| 1 | `CraftLand_batch` | [Proxy tools](tools.md#proxy-tools-3) | `src/extras.js` |
| 2 | `CraftLand_find_tools` | [Proxy tools](tools.md#proxy-tools-3) | `src/extras.js` |
| 3 | `CraftLand_diagnose` | [Proxy tools](tools.md#proxy-tools-3) | `src/diagnose.js` |
| 4 | `CraftLand_write_asset` | [File tools](tools.md#file-tools-4) | `src/files.js` |
| 5 | `CraftLand_restore_asset` | [File tools](tools.md#file-tools-4) | `src/files.js` |
| 6 | `CraftLand_sync_assets` | [File tools](tools.md#file-tools-4) | `src/files.js` |
| 7 | `CraftLand_search_assets` | [File tools](tools.md#file-tools-4) | `src/search.js` |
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
| 22 | `CraftLand_asset-entity-create` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 23 | `CraftLand_asset-entity-get` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 24 | `CraftLand_asset-entity-search` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 25 | `CraftLand_asset-entity-update` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 26 | `CraftLand_asset-entity-update-components` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 27 | `CraftLand_asset-entity-remove` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 28 | `CraftLand_asset-entity-clone` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 29 | `CraftLand_asset-entity-get-bounding-box` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 30 | `CraftLand_entity-eca-script-update` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 31 | `CraftLand_entity-type-schemas-get` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 32 | `CraftLand_component-list` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 33 | `CraftLand_component-schema-get` | [Entities and components](tools.md#entities-and-components-12) | mirror |
| 34 | `CraftLand_scene-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 35 | `CraftLand_ui-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 36 | `CraftLand_material-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 37 | `CraftLand_particle-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 38 | `CraftLand_physics-material-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 39 | `CraftLand_playerdata-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 40 | `CraftLand_bodypart-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 41 | `CraftLand_animationcontroller-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 42 | `CraftLand_behavior-tree-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 43 | `CraftLand_timeline-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 44 | `CraftLand_eca-create` | [Create new assets](tools.md#create-new-assets-11) | mirror |
| 45 | `CraftLand_prefab-create` | [Prefabs](tools.md#prefabs-5) | mirror |
| 46 | `CraftLand_prefab-create-from-entity` | [Prefabs](tools.md#prefabs-5) | mirror |
| 47 | `CraftLand_prefab-instantiate` | [Prefabs](tools.md#prefabs-5) | mirror |
| 48 | `CraftLand_prefab-detach` | [Prefabs](tools.md#prefabs-5) | mirror |
| 49 | `CraftLand_prefab-detach-all` | [Prefabs](tools.md#prefabs-5) | mirror |
| 50 | `CraftLand_scene-map-list` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 51 | `CraftLand_scene-ground-info` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 52 | `CraftLand_scene-ground-height` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 53 | `CraftLand_scene-map-regions` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 54 | `CraftLand_camera-get-state` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 55 | `CraftLand_camera-set-state` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 56 | `CraftLand_camera-reset` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 57 | `CraftLand_camera-screenshot` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 58 | `CraftLand_ui-snapshot` | [Scene, camera, UI](tools.md#scene-camera-ui-9) | mirror |
| 59 | `CraftLand_timeline-get` | [Timeline](tools.md#timeline-8) | mirror |
| 60 | `CraftLand_timeline-add-track` | [Timeline](tools.md#timeline-8) | mirror |
| 61 | `CraftLand_timeline-add-item` | [Timeline](tools.md#timeline-8) | mirror |
| 62 | `CraftLand_timeline-delete` | [Timeline](tools.md#timeline-8) | mirror |
| 63 | `CraftLand_timeline-describe-properties` | [Timeline](tools.md#timeline-8) | mirror |
| 64 | `CraftLand_timeline-set-property` | [Timeline](tools.md#timeline-8) | mirror |
| 65 | `CraftLand_timeline-set-settings` | [Timeline](tools.md#timeline-8) | mirror |
| 66 | `CraftLand_timeline-save` | [Timeline](tools.md#timeline-8) | mirror |
| 67 | `CraftLand_behavior-tree-list-node-templates` | [Behavior tree and definitions](tools.md#behavior-tree-and-definitions-5) | mirror |
| 68 | `CraftLand_definition-list` | [Behavior tree and definitions](tools.md#behavior-tree-and-definitions-5) | mirror |
| 69 | `CraftLand_definition-get` | [Behavior tree and definitions](tools.md#behavior-tree-and-definitions-5) | mirror |
| 70 | `CraftLand_definition-upsert` | [Behavior tree and definitions](tools.md#behavior-tree-and-definitions-5) | mirror |
| 71 | `CraftLand_definition-delete` | [Behavior tree and definitions](tools.md#behavior-tree-and-definitions-5) | mirror |
| 72 | `CraftLand_eca-list-actions` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 73 | `CraftLand_eca-get-action` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 74 | `CraftLand_eca-list-events` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 75 | `CraftLand_eca-get-event` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 76 | `CraftLand_eca-list-types` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 77 | `CraftLand_eca-get-type` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 78 | `CraftLand_eca-list-valuations` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 79 | `CraftLand_eca-get-valuation` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 80 | `CraftLand_eca-list-addable-components` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 81 | `CraftLand_eca-get-block-type` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 82 | `CraftLand_eca-block-config-list` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 83 | `CraftLand_eca-block-config-get` | [ECA catalog](tools.md#eca-catalog-12) | mirror |
| 84 | `CraftLand_eca-graph-get` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 85 | `CraftLand_eca-graph-get-block` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 86 | `CraftLand_eca-graph-add-block` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 87 | `CraftLand_eca-graph-remove-block` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 88 | `CraftLand_eca-graph-connect` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 89 | `CraftLand_eca-graph-disconnect` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 90 | `CraftLand_eca-graph-set-field` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 91 | `CraftLand_eca-graph-set-extra-state` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 92 | `CraftLand_eca-graph-copy-blocks` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 93 | `CraftLand_eca-graph-paste-blocks` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 94 | `CraftLand_eca-graph-add-variable` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 95 | `CraftLand_eca-graph-remove-variable` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 96 | `CraftLand_eca-graph-list-variables` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 97 | `CraftLand_eca-graph-set-component-types` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 98 | `CraftLand_eca-graph-apply-operations` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 99 | `CraftLand_eca-graph-recommend` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 100 | `CraftLand_eca-check-export` | [ECA graph and scripts](tools.md#eca-graph-and-scripts-17) | mirror |
| 101 | `CraftLand_fc-asset-registration-list` | [FC registration](tools.md#fc-registration-3) | mirror |
| 102 | `CraftLand_fc-asset-registration-upsert` | [FC registration](tools.md#fc-registration-3) | mirror |
| 103 | `CraftLand_fc-asset-registration-remove` | [FC registration](tools.md#fc-registration-3) | mirror |
| 104 | `CraftLand_game-build` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 105 | `CraftLand_game-console-get-logs` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 106 | `CraftLand_game-console-add-log` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 107 | `CraftLand_game-console-clear` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 108 | `CraftLand_game-console-subscribe` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 109 | `CraftLand_modification-list-available` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 110 | `CraftLand_modification-set-state` | [Game and editor](tools.md#game-and-editor-8) | mirror |
| 111 | `CraftLand_requirement-intake-report` | [Game and editor](tools.md#game-and-editor-8) | mirror |
