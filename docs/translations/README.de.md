<div align="center">

# CraftLand MCP

**Ein transparenter MCP-Proxy für Craftland Studio.**
Weniger Hin und Her. Weniger Kontext. Alle Tools bleiben erhalten.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | **Deutsch** | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP sitzt zwischen deinem KI-Agenten und dem MCP-Server `craftland_studio`. Es spiegelt alle Tools, Ressourcen und Prompts und ergänzt Batch-Ausführung, Tool-Suche, einen Lese-Cache und Datei-Tools, damit der Agent weniger Anfragen braucht und weniger Kontext verbraucht.

> Diese Übersetzung ist eine Kurzfassung. Die vollständige Dokumentation ist auf Englisch; bei Abweichungen gilt die englische Fassung.

## Warum verwenden

| Ohne Proxy | Mit CraftLand MCP |
|---|---|
| Ein Tool-Aufruf pro Runde | `CraftLand_batch` führt bis zu 50 Aufrufe in einer Anfrage aus |
| Der Agent lädt alle 104 Tool-Schemas, um das passende zu finden | `CraftLand_find_tools` sucht nach Stichwort oder Kategorie |
| Dieselben statischen Abfragen werden wiederholt | Der Lese-Cache beantwortet sie fünf Minuten lang |
| Ein Skript auf der Festplatte zu bearbeiten heißt, den Editor zu schließen | `CraftLand_write_asset` bearbeitet es bei geöffnetem Editor |
| Zerstörerische Tools sind immer erreichbar | `CRAFTLAND_DENY` blendet die aufgelisteten Tools aus und sperrt sie |

## Schnellstart

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Ersetze `PORT` durch den Port deines Craftland-MCP-Servers. Node.js 20 oder neuer ist erforderlich. Ersetze den ursprünglichen Eintrag `craftland_studio` durch diesen Proxy, damit die Tools nicht doppelt erscheinen.

## Konfiguration

| Variable | Bedeutung |
|---|---|
| `CRAFTLAND_MCP_URL` | URL des Craftland-MCP-Servers (zuerst Streamable HTTP, dann SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | stdio-Alternative. Sind beide gesetzt, hat der Befehl Vorrang |
| `CRAFTLAND_PROJECT_DIR` | Projektordner mit `Assets/`; aktiviert die Datei-Tools |
| `CRAFTLAND_DENY` | Kommagetrennte Tool-Namen, die ausgeblendet und gesperrt werden |
| `CRAFTLAND_CACHE_TTL_MS` | Standard `300000`; `0` schaltet den Cache aus |
| `CRAFTLAND_TIMEOUT_MS` | Standard `600000` |

## Status

Der Proxy ist durch automatisierte Tests gegen einen simulierten Upstream-Server abgedeckt. Er wurde **noch nicht** Ende-zu-Ende mit einer echten Craftland-Studio-Installation geprüft. Bei Problemen bitte [ein Issue öffnen](https://github.com/RezaAbangkuy/CraftLand-MCP/issues).

## Dokumentation (Englisch)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [llms.txt](../../llms.txt)

---

<div align="center">

MIT-Lizenz

</div>
