<div align="center">

# CraftLand MCP

**Proxy MCP transparente para Craftland Studio.**
Menos idas y vueltas. Menos contexto. Todas las herramientas siguen ahí.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | **Español** | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP se sitúa entre tu agente de IA y el servidor MCP `craftland_studio`. Refleja todas las herramientas, recursos y prompts, y añade ejecución por lotes, búsqueda de herramientas, caché de lectura, herramientas de archivos y diagnóstico de la consola, para que el agente necesite menos peticiones y menos contexto.

> Proyecto de la comunidad. CraftLand MCP no es un producto oficial de Garena y no está afiliado ni respaldado por Garena.

> Esta traducción es abreviada. La documentación completa está en inglés; si hay diferencias, prevalece la versión en inglés.

## Por qué usarlo

| Sin proxy | Con CraftLand MCP |
|---|---|
| Una llamada a herramienta por cada ida y vuelta | `CraftLand_batch` ejecuta hasta 50 llamadas en una sola petición |
| El agente carga los 104 esquemas de herramientas para encontrar la adecuada | `CraftLand_find_tools` busca por palabra clave o categoría |
| Se repiten las mismas consultas estáticas | La caché de lectura las responde durante cinco minutos y cualquier escritura la vacía |
| Para editar un script en disco hay que cerrar el editor | `CraftLand_write_asset` guarda, hace copia de seguridad, escribe, actualiza y verifica con el editor abierto |
| Un cambio erróneo es difícil de deshacer | La versión anterior se respalda (se conservan las 50 más recientes) y `CraftLand_restore_asset` la restaura |
| Archivos modificados tras un `git pull` | `CraftLand_sync_assets` los encuentra y los actualiza en una sola llamada |
| Saber dónde se usa algo | `CraftLand_search_assets` devuelve archivo y línea |
| Saber por qué falla el juego | `CraftLand_diagnose` compila, lee la consola, agrupa los mensajes repetidos y muestra la línea de código a la que apunta cada error |
| Las herramientas destructivas siempre están disponibles | `CRAFTLAND_DENY` oculta y bloquea las que indiques, también dentro de `CraftLand_batch` |

## Inicio rápido

Requiere Node.js 20 o superior y git. No hace falta clonar ni ejecutar `npm install`. Sustituye `PORT` por el puerto de tu servidor MCP de Craftland.

```bash
# 1. Comprueba la conexión (también llena la caché de npx, así el primer arranque en tu cliente es rápido)
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. Añádelo a tu cliente (ejemplo con Claude Code)
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Sustituye la entrada original de `craftland_studio` por este proxy para que las herramientas no aparezcan duplicadas. Para otros clientes (Codex, Cursor, VS Code y más), consulta [Setup en el README en inglés](../../README.md#setup).

### Pídele a tu IA que lo instale

¿No quieres editar archivos de configuración a mano? Pega este prompt en tu agente de IA (Claude Code, Codex, Cursor, ...) y él hará la instalación por ti.

```text
Instala CraftLand MCP en mi PC.
Repo: https://github.com/RezaAbangkuy/CraftLand-MCP

CÓMO TRABAJAR
- Hazlo tú mismo si puedes. Si no, guíame un paso por mensaje.
- Sé breve. Adapta los comandos a mi sistema operativo.

PASOS
1. Comprueba que Node.js 20+ y Git estén instalados.
2. Abre la configuración MCP de mi aplicación de IA.
3. Toma la dirección de la entrada "craftland_studio" existente.
   Si no hay ninguna, pregúntame. No adivines el puerto.
4. Haz una copia de seguridad de la configuración y sigue la sección "Install (for AI agents)" de
   https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
5. Reemplaza solo la entrada "craftland_studio" y define:
   CRAFTLAND_PREFIX=on
   CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove
6. Ejecuta doctor y dime el resultado.
7. Pídeme que cierre y vuelva a abrir la aplicación; luego prueba CraftLand_find_tools.

REGLAS
- No toques otros servidores MCP.
- No borres archivos sin preguntar.
- Nunca muestres tokens ni secretos.
```

## Herramientas

El proxy expone todas las herramientas de Craftland (**104**) más **3** herramientas del proxy (`CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose`) y **4** herramientas de archivos (`CraftLand_write_asset`, `CraftLand_restore_asset`, `CraftLand_sync_assets`, `CraftLand_search_assets`), **111** en total. Las herramientas de archivos solo aparecen si defines `CRAFTLAND_PROJECT_DIR`. La lista completa está en el [catálogo de herramientas](../tools.md) y una única tabla con las 111 herramientas en el [índice de herramientas](../tool-index.md).

## Configuración

| Variable | Función |
|---|---|
| `CRAFTLAND_MCP_URL` | URL del servidor MCP de Craftland (primero Streamable HTTP, luego SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Alternativa por stdio. Si también hay una URL, el comando tiene prioridad |
| `CRAFTLAND_MCP_HEADERS` | Objeto JSON con cabeceras HTTP adicionales, por ejemplo un token de autenticación. Solo en modo URL |
| `CRAFTLAND_DENY` | Nombres de herramientas separados por comas que se ocultan y se bloquean |
| `CRAFTLAND_TIMEOUT_MS` | Por defecto `600000`; tiempo límite por llamada, se reinicia cuando el servidor informa progreso |
| `CRAFTLAND_CACHE_TTL_MS` | Por defecto `300000`; `0` desactiva la caché |
| `CRAFTLAND_CONNECT_WAIT_MS` | Por defecto `8000`; cuánto espera el proxy a Craftland al arrancar. Pasado ese tiempo empieza a servir igualmente (solo con las herramientas `CraftLand_*`) y sigue reintentando en segundo plano. `0` espera y falla enseguida |
| `CRAFTLAND_HEARTBEAT_MS` | Por defecto `15000`; intervalo de los avisos de progreso al cliente mientras una llamada está en curso. `0` los desactiva |
| `CRAFTLAND_CREDIT` | Por defecto `on`; `off` oculta el crédito del creador que se muestra en tiempo de ejecución |
| `CRAFTLAND_PROJECT_DIR` | Carpeta del proyecto que contiene `Assets/`; activa las herramientas de archivos |
| `CRAFTLAND_LOG_DELAY_MS` | Por defecto `1000`; espera antes de leer los errores del editor tras una actualización o compilación |
| `CRAFTLAND_SEARCH_DIRS` | Carpetas de proyecto adicionales donde también busca `CraftLand_search_assets`. Separa con `;` en Windows y con `:` en el resto |

Todas las opciones: [Configuration](../configuration.md).

## Estado

El proxy está cubierto por pruebas automáticas que se ejecutan contra un servidor upstream simulado. **Aún no** se ha verificado de extremo a extremo en una instalación real de Craftland Studio. Si encuentras un problema, por favor [abre un issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) en indonesio o en inglés.

## Documentación (en inglés)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Tool index](../tool-index.md) · [Search](../search.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [License](../../LICENSE) · [Notice](../../NOTICE) · [llms.txt](../../llms.txt)

---

<div align="center">

Licencia Apache 2.0. Creado por RezaResduy ([@RezaAbangkuy](https://github.com/RezaAbangkuy)) junto con la comunidad indonesia de Craftland. Conserva los archivos [LICENSE](../../LICENSE) y [NOTICE](../../NOTICE) en cada copia y fork.

</div>
