<div align="center">

# CraftLand MCP

**Transparenter MCP-Proxy für Craftland Studio.**
Weniger Roundtrips. Weniger Kontext. Alle Tools bleiben erhalten.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | **Deutsch** | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP sitzt zwischen Ihrem KI-Agenten und dem MCP-Server `craftland_studio`. Es spiegelt alle Tools, Ressourcen und Prompts und ergänzt Batch-Ausführung, Tool-Suche, einen Lese-Cache, Datei-Tools und Konsolendiagnose, damit der Agent weniger Anfragen und weniger Kontext braucht.

> Community-Projekt. CraftLand MCP ist kein offizielles Produkt von Garena und weder mit Garena verbunden noch von Garena unterstützt.

> Diese Übersetzung ist gekürzt. Die vollständige Dokumentation liegt auf Englisch vor; bei Abweichungen gilt die englische Fassung.

## Warum verwenden

| Ohne Proxy | Mit CraftLand MCP |
|---|---|
| Ein Tool-Aufruf pro Roundtrip | `CraftLand_batch` führt bis zu 50 Aufrufe in einer Anfrage aus |
| Der Agent lädt alle 104 Tool-Schemas, um das passende zu finden | `CraftLand_find_tools` sucht nach Stichwort oder Kategorie |
| Dieselben statischen Abfragen werden wiederholt | Der Lese-Cache beantwortet sie fünf Minuten lang, jeder Schreibzugriff leert ihn |
| Zum Bearbeiten eines Skripts auf der Festplatte muss der Editor geschlossen werden | `CraftLand_write_asset` speichert, sichert, schreibt, aktualisiert und prüft bei geöffnetem Editor |
| Eine fehlerhafte Änderung lässt sich schwer rückgängig machen | Die vorherige Version wird gesichert (die 50 neuesten bleiben erhalten) und `CraftLand_restore_asset` stellt sie wieder her |
| Dateien haben sich nach einem `git pull` geändert | `CraftLand_sync_assets` findet sie und aktualisiert sie in einem Aufruf |
| Herausfinden, wo etwas verwendet wird | `CraftLand_search_assets` liefert Datei und Zeile |
| Herausfinden, warum das Spiel nicht funktioniert | `CraftLand_diagnose` baut das Projekt, liest die Konsole, fasst wiederholte Meldungen zusammen und zeigt die Quellzeile, auf die jeder Fehler verweist |
| Zerstörerische Tools sind immer erreichbar | `CRAFTLAND_DENY` blendet die von Ihnen aufgelisteten aus und sperrt sie, auch innerhalb von `CraftLand_batch` |

## Schnellstart

Erfordert Node.js 20 oder neuer und git. Kein Klonen, kein `npm install`. Ersetzen Sie `PORT` durch den Port Ihres Craftland-MCP-Servers.

```bash
# 1. Verbindung prüfen (füllt auch den npx-Cache, damit der erste Start im Client schnell geht)
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. Zum Client hinzufügen (Beispiel: Claude Code)
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Ersetzen Sie den ursprünglichen Eintrag `craftland_studio` durch diesen Proxy, damit die Tools nicht doppelt erscheinen. Für andere Clients (Codex, Cursor, VS Code und weitere) siehe [Setup im englischen README](../../README.md#setup).

### KI die Installation übernehmen lassen

Sie möchten Konfigurationsdateien nicht von Hand bearbeiten? Fügen Sie diesen Prompt in Ihren KI-Agenten (Claude Code, Codex, Cursor, ...) ein, dann übernimmt er die Einrichtung.

```text
Installiere CraftLand MCP auf meinem PC.
Repo: https://github.com/RezaAbangkuy/CraftLand-MCP

ARBEITSWEISE
- Mach es selbst, wenn du kannst. Wenn nicht, führe mich pro Nachricht einen Schritt.
- Fass dich kurz. Passe die Befehle an mein Betriebssystem an.

SCHRITTE
1. Prüfe, ob Node.js 20+ und Git installiert sind.
2. Öffne die MCP-Konfiguration meiner KI-App.
3. Übernimm die Adresse aus dem vorhandenen Eintrag "craftland_studio".
   Falls keiner existiert, frag mich. Rate keinen Port.
4. Sichere die Konfiguration und folge dann dem Abschnitt "Install (for AI agents)" in
   https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
5. Ersetze nur den Eintrag "craftland_studio" und setze:
   CRAFTLAND_PREFIX=on
   CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove
6. Führe doctor aus und nenne mir das Ergebnis.
7. Bitte mich, die App zu beenden und neu zu öffnen, und probiere dann CraftLand_find_tools aus.

REGELN
- Fasse keine anderen MCP-Server an.
- Lösche keine Dateien ohne Rückfrage.
- Gib niemals Tokens oder Geheimnisse aus.
```

## Tools

Der Proxy stellt alle Craftland-Tools bereit (**104**), dazu **3** Proxy-Tools (`CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose`) und **4** Datei-Tools (`CraftLand_write_asset`, `CraftLand_restore_asset`, `CraftLand_sync_assets`, `CraftLand_search_assets`), insgesamt **111**. Die Datei-Tools erscheinen nur, wenn `CRAFTLAND_PROJECT_DIR` gesetzt ist. Die vollständige Liste steht im [Tool-Katalog](../tools.md), eine einzige Tabelle aller 111 Tools im [Tool-Index](../tool-index.md).

## Konfiguration

| Variable | Zweck |
|---|---|
| `CRAFTLAND_MCP_URL` | URL des Craftland-MCP-Servers (zuerst Streamable HTTP, dann SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Alternative über stdio. Ist zusätzlich eine URL gesetzt, hat der Befehl Vorrang |
| `CRAFTLAND_MCP_HEADERS` | JSON-Objekt mit zusätzlichen HTTP-Headern, zum Beispiel einem Auth-Token. Nur im URL-Modus |
| `CRAFTLAND_DENY` | Kommagetrennte Tool-Namen, die ausgeblendet und gesperrt werden |
| `CRAFTLAND_TIMEOUT_MS` | Standard `600000`; Timeout pro Aufruf, wird zurückgesetzt, sobald der Server Fortschritt meldet |
| `CRAFTLAND_CACHE_TTL_MS` | Standard `300000`; `0` schaltet den Cache aus |
| `CRAFTLAND_CONNECT_WAIT_MS` | Standard `8000`; wie lange der Proxy beim Start auf Craftland wartet. Danach arbeitet er trotzdem (nur die `CraftLand_*`-Tools sind gelistet) und versucht es im Hintergrund weiter. `0` wartet und schlägt sofort fehl |
| `CRAFTLAND_HEARTBEAT_MS` | Standard `15000`; Abstand der Fortschritts-Pings an den Client, solange ein Aufruf läuft. `0` schaltet sie aus |
| `CRAFTLAND_CREDIT` | Standard `on`; `off` blendet den zur Laufzeit angezeigten Urheberhinweis aus |
| `CRAFTLAND_PROJECT_DIR` | Projektordner mit `Assets/`; aktiviert die Datei-Tools |
| `CRAFTLAND_LOG_DELAY_MS` | Standard `1000`; Wartezeit, bevor nach einer Aktualisierung oder einem Build die Editor-Fehler gelesen werden |
| `CRAFTLAND_SEARCH_DIRS` | Zusätzliche Projektordner, die `CraftLand_search_assets` ebenfalls durchsucht. Trennzeichen `;` unter Windows, sonst `:` |

Alle Optionen: [Configuration](../configuration.md).

## Status

Der Proxy ist durch automatisierte Tests gegen einen simulierten Upstream-Server abgedeckt. Eine **Ende-zu-Ende**-Prüfung an einer echten Craftland-Studio-Installation **steht noch aus**. Wenn Sie auf ein Problem stoßen, [eröffnen Sie bitte ein Issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues), auf Indonesisch oder Englisch.

## Dokumentation (auf Englisch)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Tool index](../tool-index.md) · [Search](../search.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [License](../../LICENSE) · [Notice](../../NOTICE) · [llms.txt](../../llms.txt)

---

<div align="center">

Lizenziert unter Apache 2.0. Erstellt von RezaResduy ([@RezaAbangkuy](https://github.com/RezaAbangkuy)) gemeinsam mit der indonesischen Craftland-Community. Bitte behalten Sie die Dateien [LICENSE](../../LICENSE) und [NOTICE](../../NOTICE) bei jeder Kopie und jedem Fork bei.

</div>
