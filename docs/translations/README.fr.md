<div align="center">

# CraftLand MCP

**Un proxy MCP transparent pour Craftland Studio.**
Moins d'allers-retours. Moins de contexte. Tous les outils restent disponibles.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | **Français** | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP se place entre votre agent IA et le serveur MCP `craftland_studio`. Il reprend tous les outils, ressources et prompts, et ajoute l'exécution par lots, la recherche d'outils, un cache de lecture et des outils de fichiers, afin que l'agent fasse moins d'allers-retours et consomme moins de contexte.

> Cette traduction est un résumé. La documentation complète est en anglais ; en cas de divergence, la version anglaise fait foi.

## Pourquoi l'utiliser

| Sans le proxy | Avec CraftLand MCP |
|---|---|
| Un appel d'outil par aller-retour | `CraftLand_batch` exécute jusqu'à 50 appels en une seule requête |
| L'agent charge les 104 schémas pour trouver le bon outil | `CraftLand_find_tools` cherche par mot-clé ou par catégorie |
| Les mêmes requêtes statiques sont répétées | Le cache de lecture y répond pendant cinq minutes |
| Modifier un script sur disque oblige à fermer l'éditeur | `CraftLand_write_asset` le modifie éditeur ouvert |
| Les outils destructeurs sont toujours accessibles | `CRAFTLAND_DENY` masque et bloque ceux que vous listez |

## Démarrage rapide

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Remplacez `PORT` par le port de votre serveur MCP Craftland. Node.js 20 ou plus récent est requis. Remplacez l'entrée `craftland_studio` d'origine par ce proxy pour que les outils n'apparaissent pas en double.

## Configuration

| Variable | Rôle |
|---|---|
| `CRAFTLAND_MCP_URL` | URL du serveur MCP Craftland (Streamable HTTP d'abord, puis SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Alternative via stdio. La commande l'emporte si les deux sont définies |
| `CRAFTLAND_PROJECT_DIR` | Dossier du projet contenant `Assets/` ; active les outils de fichiers |
| `CRAFTLAND_DENY` | Noms d'outils séparés par des virgules à masquer et bloquer |
| `CRAFTLAND_CACHE_TTL_MS` | `300000` par défaut ; `0` désactive le cache |
| `CRAFTLAND_TIMEOUT_MS` | `600000` par défaut |

## État du projet

Le proxy est couvert par des tests automatisés contre un serveur upstream simulé. Il n'a **pas encore** été vérifié de bout en bout sur une vraie installation de Craftland Studio. En cas de problème, merci d'[ouvrir une issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues).

## Documentation (en anglais)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [llms.txt](../../llms.txt)

---

<div align="center">

Licence MIT

</div>
