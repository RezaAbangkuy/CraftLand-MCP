<div align="center">

# CraftLand MCP

**Un proxy MCP transparente para Craftland Studio.**
Menos idas y vueltas. Menos contexto. Todas las herramientas siguen ahí.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | **Español** | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP se sitúa entre tu agente de IA y el servidor MCP `craftland_studio`. Replica todas las herramientas, recursos y prompts, y añade ejecución por lotes, búsqueda de herramientas, caché de lectura y herramientas de archivos, para que el agente necesite menos viajes de ida y vuelta y gaste menos contexto.

> Esta traducción es un resumen. La documentación completa está en inglés; si hay diferencias, prevalece la versión en inglés.

## Por qué usarlo

| Sin el proxy | Con CraftLand MCP |
|---|---|
| Una llamada de herramienta por viaje | `CraftLand_batch` ejecuta hasta 50 llamadas en una sola petición |
| El agente carga los 104 esquemas para encontrar el adecuado | `CraftLand_find_tools` busca por palabra clave o categoría |
| Se repiten las mismas consultas estáticas | La caché de lectura las responde durante cinco minutos |
| Editar un script en disco obliga a cerrar el editor | `CraftLand_write_asset` lo edita con el editor abierto |
| Las herramientas destructivas están siempre al alcance | `CRAFTLAND_DENY` oculta y bloquea las que indiques |

## Inicio rápido

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Sustituye `PORT` por el puerto de tu servidor MCP de Craftland. Requiere Node.js 20 o superior. Reemplaza la entrada original `craftland_studio` por este proxy para que las herramientas no aparezcan duplicadas.

## Configuración

| Variable | Función |
|---|---|
| `CRAFTLAND_MCP_URL` | URL del servidor MCP de Craftland (primero Streamable HTTP, luego SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Alternativa por stdio. Si se definen ambas, gana el comando |
| `CRAFTLAND_PROJECT_DIR` | Carpeta del proyecto que contiene `Assets/`; activa las herramientas de archivos |
| `CRAFTLAND_DENY` | Nombres de herramientas separados por comas que se ocultan y bloquean |
| `CRAFTLAND_CACHE_TTL_MS` | Por defecto `300000`; `0` desactiva la caché |
| `CRAFTLAND_TIMEOUT_MS` | Por defecto `600000` |

## Estado

El proxy está cubierto por pruebas automáticas contra un servidor upstream simulado. **Todavía no** se ha verificado de extremo a extremo con una instalación real de Craftland Studio. Si encuentras un problema, por favor [abre un issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues).

## Documentación (en inglés)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [llms.txt](../../llms.txt)

---

<div align="center">

Licencia MIT

</div>
