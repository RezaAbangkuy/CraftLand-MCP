# Tool catalog

**English** | [Bahasa Indonesia](id/tools.md)

Every tool in the Craftland sections below is mirrored from the `craftland_studio` MCP server (104 at the time of writing). The proxy adds its own tools on top. This page is a snapshot: the proxy always serves the live list it reads from Craftland on startup. Use `CraftLand_find_tools` to see the current descriptions and required arguments. For a single table of every tool and where it lives, see the [Tool index](tool-index.md).

- [Proxy tools](#proxy-tools-3) · [File tools](#file-tools-4)
- [Asset](#asset-14) · [Entities and components](#entities-and-components-12) · [Create new assets](#create-new-assets-11) · [Prefabs](#prefabs-5)
- [Scene, camera, UI](#scene-camera-ui-9) · [Timeline](#timeline-8) · [Behavior tree and definitions](#behavior-tree-and-definitions-5)
- [ECA catalog](#eca-catalog-12) · [ECA graph and scripts](#eca-graph-and-scripts-17)
- [FC registration](#fc-registration-3) · [Game and editor](#game-and-editor-8)

## Proxy tools (3)

| Tool | Description |
|---|---|
| `CraftLand_batch` | Run up to 50 tool calls in one request, in order or in parallel. Stops at the first error unless `stopOnError` is `false`. |
| `CraftLand_find_tools` | Search the catalog by keyword or category. Returns names, short descriptions and required arguments. |
| `CraftLand_diagnose` | Find what is wrong: optional build, then read the editor console, group repeats, point each error at a file and line under `Assets/` with the source around it, optional screenshots. Does not run the game. |

Arguments and behavior are documented in [Configuration](configuration.md#proxy-tools).

## File tools (4)

| Tool | Description |
|---|---|
| `CraftLand_write_asset` | Edit a text asset on disk while the editor stays open: save, back up, write, refresh, verify, report editor errors. Takes `content` or exact-match `edits`. |
| `CraftLand_restore_asset` | Restore a file from its backup (latest by default) and refresh it. `list` shows the versions. |
| `CraftLand_sync_assets` | Refresh every file under `Assets/` that changed on disk since the last sync, in one call. |
| `CraftLand_search_assets` | Find files under `Assets/` on disk, in any subfolder, by part of the path (`name`) or extension (`ext`), or search the text inside them (`query`, returns `path:line` matches). Read-only. |

Only listed when `CRAFTLAND_PROJECT_DIR` is set. Arguments and safety rules are in [Configuration](configuration.md#file-tools). These tools cannot be nested inside `CraftLand_batch`.

## Asset (14)

| Tool | Description |
|---|---|
| `asset-list` | List assets of a given type, with pagination |
| `asset-get` | Get an asset (scene, prefab, UI, timeline, .ac, .xbt) with its entities |
| `asset-open` | Open an asset through the editor's native flow |
| `asset-save` | Save one asset |
| `asset-refresh` | Re-import assets or folders from disk |
| `asset-import` | Import external files or folders into the project |
| `asset-delete` | Delete an asset (cannot be undone) |
| `asset-set-property` | Set a property on an asset |
| `read-raw-asset` | Read the raw file content of an asset from disk |
| `asset-supported-types` | List the asset types the project supports |
| `asset-library-categories` | Category tree of the built-in library (`lib://`) |
| `asset-store-categories` | Category tree of the resource store |
| `asset-store-search` | Search the online resource store |
| `asset-store-open` | Open a resource store detail page |

## Entities and components (12)

| Tool | Description |
|---|---|
| `asset-entity-create` | Create entities in UI, scene, prefab, .ac, timeline or .xbt assets, including nested children |
| `asset-entity-get` | Get one entity, optionally with its children |
| `asset-entity-search` | Search and filter entities by name, type, parent or property |
| `asset-entity-update` | Update properties on one or many entities in a single call |
| `asset-entity-update-components` | Replace, add or remove an entity's components |
| `asset-entity-remove` | Remove an entity |
| `asset-entity-clone` | Duplicate an entity, deep or shallow |
| `asset-entity-get-bounding-box` | Local-space bounding box of an entity subtree |
| `entity-eca-script-update` | Attach or detach ECA and FC scripts on an entity |
| `entity-type-schemas-get` | Static property schemas per entity type |
| `component-list` | List registered components |
| `component-schema-get` | Property schema of one component |

## Create new assets (11)

| Tool | Description |
|---|---|
| `scene-create` | New scene from a base map |
| `ui-create` | New UI asset |
| `material-create` | New material |
| `particle-create` | New particles asset |
| `physics-material-create` | New Physical Material (.phymat) |
| `playerdata-create` | New PlayerData V2 (.pd) |
| `bodypart-create` | New BodyPart config (.bpc) |
| `animationcontroller-create` | New AnimationController (.ac) |
| `behavior-tree-create` | New BehaviorTree (.xbt) |
| `timeline-create` | New Timeline / Performance (.pfm) |
| `eca-create` | New ECA script (server or client) |

## Prefabs (5)

| Tool | Description |
|---|---|
| `prefab-create` | Create a new prefab from scratch |
| `prefab-create-from-entity` | Create a prefab from an existing entity |
| `prefab-instantiate` | Place a prefab into a scene or UI |
| `prefab-detach` | Detach one entity from its prefab link |
| `prefab-detach-all` | Detach an entire subtree from its prefab links |

## Scene, camera, UI (9)

| Tool | Description |
|---|---|
| `scene-map-list` | List base maps (required before `scene-create`) |
| `scene-ground-info` | Ground model of the current scene |
| `scene-ground-height` | Ground height (Y) at an (x, z) position |
| `scene-map-regions` | Regions, landmarks and routes of the map |
| `camera-get-state` | Current camera position and orientation |
| `camera-set-state` | Set the camera |
| `camera-reset` | Reset the camera to its default |
| `camera-screenshot` | Screenshot of the scene from the camera |
| `ui-snapshot` | Snapshot of the editor UI |

## Timeline (8)

| Tool | Description |
|---|---|
| `timeline-get` | Read the whole timeline tree |
| `timeline-add-track` | Add a track |
| `timeline-add-item` | Add an item or keyframe to a track |
| `timeline-delete` | Delete tracks and/or items |
| `timeline-describe-properties` | Describe the editable properties of a node |
| `timeline-set-property` | Set a track or item property |
| `timeline-set-settings` | Set timeline settings (frame rate, duration mode, and so on) |
| `timeline-save` | Save the timeline to disk |

## Behavior tree and definitions (5)

| Tool | Description |
|---|---|
| `behavior-tree-list-node-templates` | Node templates (Sequence, Selector, Wait, custom) |
| `definition-list` | List project-owned definitions |
| `definition-get` | Get one definition |
| `definition-upsert` | Create or update a definition |
| `definition-delete` | Delete a definition |

## ECA catalog (12)

| Tool | Description |
|---|---|
| `eca-list-actions`, `eca-get-action` | List / get ECA actions |
| `eca-list-events`, `eca-get-event` | List / get ECA events |
| `eca-list-types`, `eca-get-type` | List / get ECA types |
| `eca-list-valuations`, `eca-get-valuation` | List / get ECA valuation functions |
| `eca-list-addable-components` | Components that can be added to an entity type |
| `eca-get-block-type` | Blockly block type schema |
| `eca-block-config-list`, `eca-block-config-get` | List / get block configurations |

## ECA graph and scripts (17)

| Tool | Description |
|---|---|
| `eca-graph-get` | Read a graph (blocks, variables, functions) |
| `eca-graph-get-block` | One block and its subtree |
| `eca-graph-add-block` | Add a block |
| `eca-graph-remove-block` | Remove a block |
| `eca-graph-connect`, `eca-graph-disconnect` | Connect / disconnect blocks |
| `eca-graph-set-field` | Set a block field |
| `eca-graph-set-extra-state` | Change a block's extraState |
| `eca-graph-copy-blocks`, `eca-graph-paste-blocks` | Copy / paste blocks between graphs |
| `eca-graph-add-variable`, `eca-graph-remove-variable`, `eca-graph-list-variables` | Manage graph variables |
| `eca-graph-set-component-types` | Change the component types of `this` |
| `eca-graph-apply-operations` | Many graph operations with a single load and save (the fastest way to edit a graph) |
| `eca-graph-recommend` | Submit recommended blocks to the flyout |
| `eca-check-export` | Check a script's export |

## FC registration (3)

| Tool | Description |
|---|---|
| `fc-asset-registration-list` | List FC asset registrations and supported types |
| `fc-asset-registration-upsert` | Create or update a registration (supports `dryRun`) |
| `fc-asset-registration-remove` | Remove a registration (supports `dryRun`) |

## Game and editor (8)

| Tool | Description |
|---|---|
| `game-build` | Build (compile and package) the project |
| `game-console-get-logs` | Read the editor console logs |
| `game-console-add-log` | Add a log entry (category `ai`) |
| `game-console-clear` | Clear the console |
| `game-console-subscribe` | Turn real-time log streaming on or off |
| `modification-list-available` | List modification modules available to install |
| `modification-set-state` | Change the state of a modification module |
| `requirement-intake-report` | Report a product requirement or bug to the intake service |
