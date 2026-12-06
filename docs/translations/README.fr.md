<div align="center">

# CraftLand MCP

**Proxy MCP transparent pour Craftland Studio.**
Moins d'allers-retours. Moins de contexte. Tous les outils restent disponibles.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | **Français** | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP s'insère entre votre agent IA et le serveur MCP `craftland_studio`. Il reflète tous les outils, ressources et prompts, et ajoute l'exécution par lots, la recherche d'outils, un cache de lecture, des outils de fichiers et un diagnostic de la console, afin que l'agent ait besoin de moins de requêtes et de moins de contexte.

> Projet communautaire. CraftLand MCP n'est pas un produit officiel de Garena et n'est ni affilié à Garena ni approuvé par Garena.

> Cette traduction est abrégée. La documentation complète est en anglais ; en cas de divergence, la version anglaise fait foi.

## Pourquoi l'utiliser

| Sans proxy | Avec CraftLand MCP |
|---|---|
| Un appel d'outil par aller-retour | `CraftLand_batch` exécute jusqu'à 50 appels en une seule requête |
| L'agent charge les 104 schémas d'outils pour trouver le bon | `CraftLand_find_tools` cherche par mot-clé ou par catégorie |
| Les mêmes requêtes statiques sont répétées | Le cache de lecture y répond pendant cinq minutes, et toute écriture le vide |
| Modifier un script sur le disque oblige à fermer l'éditeur | `CraftLand_write_asset` enregistre, sauvegarde, écrit, actualise et vérifie, l'éditeur restant ouvert |
| Une mauvaise modification est difficile à annuler | La version précédente est sauvegardée (les 50 plus récentes sont conservées) et `CraftLand_restore_asset` la restaure |
| Fichiers modifiés après un `git pull` | `CraftLand_sync_assets` les trouve et les actualise en un seul appel |
| Savoir où quelque chose est utilisé | `CraftLand_search_assets` renvoie le fichier et la ligne |
| Savoir pourquoi le jeu plante | `CraftLand_diagnose` compile, lit la console, regroupe les messages répétés et affiche la ligne de code visée par chaque erreur |
| Les outils destructeurs sont toujours accessibles | `CRAFTLAND_DENY` masque et bloque ceux que vous listez, y compris dans `CraftLand_batch` |

## Démarrage rapide

Nécessite Node.js 20 ou plus récent et git. Pas de clone, pas de `npm install`. Remplacez `PORT` par le port de votre serveur MCP Craftland.

```bash
# 1. Vérifier la connexion (remplit aussi le cache npx, le premier démarrage dans votre client sera plus rapide)
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. L'ajouter à votre client (exemple avec Claude Code)
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Remplacez l'entrée d'origine `craftland_studio` par ce proxy pour éviter que les outils apparaissent en double. Pour les autres clients (Codex, Cursor, VS Code, etc.), voir [Setup dans le README anglais](../../README.md#setup).

### Demandez à votre IA de l'installer

Vous ne voulez pas modifier les fichiers de configuration à la main ? Collez ce prompt dans votre agent IA (Claude Code, Codex, Cursor, ...) et il fera l'installation à votre place.

```text
Installe CraftLand MCP sur mon PC.
Repo : https://github.com/RezaAbangkuy/CraftLand-MCP

FONCTIONNEMENT
- Fais-le toi-même si tu peux. Sinon, guide-moi une étape par message.
- Reste bref. Adapte les commandes à mon système d'exploitation.

ÉTAPES
1. Vérifie que Node.js 20+ et Git sont installés.
2. Ouvre la configuration MCP de mon application IA.
3. Récupère l'adresse dans l'entrée "craftland_studio" existante.
   S'il n'y en a pas, demande-moi. Ne devine pas le port.
4. Sauvegarde la configuration, puis suis la section "Install (for AI agents)" de
   https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
5. Remplace uniquement l'entrée "craftland_studio" et définis :
   CRAFTLAND_PREFIX=on
   CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove
6. Lance doctor et donne-moi le résultat.
7. Demande-moi de quitter et de rouvrir l'application, puis essaie CraftLand_find_tools.

RÈGLES
- Ne touche pas aux autres serveurs MCP.
- Ne supprime aucun fichier sans demander.
- N'affiche jamais de jetons ni de secrets.
```

## Outils

Le proxy expose tous les outils de Craftland (**104**), plus **3** outils du proxy (`CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose`) et **4** outils de fichiers (`CraftLand_write_asset`, `CraftLand_restore_asset`, `CraftLand_sync_assets`, `CraftLand_search_assets`), soit **111** au total. Les outils de fichiers n'apparaissent que si `CRAFTLAND_PROJECT_DIR` est défini. La liste complète se trouve dans le [catalogue des outils](../tools.md), et un tableau unique des 111 outils dans l'[index des outils](../tool-index.md).

## Configuration

| Variable | Rôle |
|---|---|
| `CRAFTLAND_MCP_URL` | URL du serveur MCP de Craftland (Streamable HTTP d'abord, puis SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Alternative via stdio. Si une URL est aussi définie, la commande est prioritaire |
| `CRAFTLAND_MCP_HEADERS` | Objet JSON d'en-têtes HTTP supplémentaires, par exemple un jeton d'authentification. Mode URL uniquement |
| `CRAFTLAND_DENY` | Noms d'outils séparés par des virgules à masquer et à bloquer |
| `CRAFTLAND_TIMEOUT_MS` | Par défaut `600000` ; délai par appel, réinitialisé lorsque le serveur signale une progression |
| `CRAFTLAND_CACHE_TTL_MS` | Par défaut `300000` ; `0` désactive le cache |
| `CRAFTLAND_CONNECT_WAIT_MS` | Par défaut `8000` ; durée pendant laquelle le proxy attend Craftland au démarrage. Passé ce délai, il se met quand même à servir (seuls les outils `CraftLand_*` sont listés) et continue de réessayer en arrière-plan. `0` attend et échoue immédiatement |
| `CRAFTLAND_HEARTBEAT_MS` | Par défaut `15000` ; intervalle des pings de progression envoyés au client pendant un appel. `0` les désactive |
| `CRAFTLAND_CREDIT` | Par défaut `on` ; `off` masque le crédit du créateur affiché à l'exécution |
| `CRAFTLAND_PROJECT_DIR` | Dossier du projet contenant `Assets/` ; active les outils de fichiers |
| `CRAFTLAND_LOG_DELAY_MS` | Par défaut `1000` ; attente avant de lire les erreurs de l'éditeur après une actualisation ou une compilation |
| `CRAFTLAND_SEARCH_DIRS` | Dossiers de projet supplémentaires que `CraftLand_search_assets` parcourt aussi. Séparez avec `;` sous Windows, `:` ailleurs |

Toutes les options : [Configuration](../configuration.md).

## Statut

Le proxy est couvert par des tests automatisés exécutés contre un faux serveur upstream. Il **n'a pas encore** été vérifié de bout en bout sur une installation réelle de Craftland Studio. En cas de problème, [ouvrez une issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) en indonésien ou en anglais.

## Documentation (en anglais)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Tool index](../tool-index.md) · [Search](../search.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [License](../../LICENSE) · [Notice](../../NOTICE) · [llms.txt](../../llms.txt)

---

<div align="center">

Sous licence Apache 2.0. Créé par RezaResduy ([@RezaAbangkuy](https://github.com/RezaAbangkuy)) avec la communauté indonésienne de Craftland. Conservez les fichiers [LICENSE](../../LICENSE) et [NOTICE](../../NOTICE) avec chaque copie et chaque fork.

</div>
