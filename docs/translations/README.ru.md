<div align="center">

# CraftLand MCP

**Прозрачный MCP-прокси для Craftland Studio.**
Меньше обращений туда и обратно. Меньше контекста. Все инструменты на месте.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | **Русский**

</div>

---

CraftLand MCP стоит между вашим ИИ-агентом и MCP-сервером `craftland_studio`. Он зеркалирует все инструменты, ресурсы и промпты и добавляет пакетное выполнение, поиск инструментов, кэш чтения и файловые инструменты, чтобы агенту требовалось меньше запросов и меньше контекста.

> Этот перевод сокращённый. Полная документация на английском; при расхождениях приоритет у английской версии.

## Зачем это нужно

| Без прокси | С CraftLand MCP |
|---|---|
| Один вызов инструмента за обращение | `CraftLand_batch` выполняет до 50 вызовов в одном запросе |
| Агент загружает все 104 схемы, чтобы найти нужный инструмент | `CraftLand_find_tools` ищет по ключевому слову или категории |
| Одни и те же статические запросы повторяются | Кэш чтения отвечает на них пять минут |
| Чтобы изменить скрипт на диске, нужно закрыть редактор | `CraftLand_write_asset` правит его при открытом редакторе |
| Разрушительные инструменты всегда доступны | `CRAFTLAND_DENY` скрывает и блокирует перечисленные вами |

## Быстрый старт

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Замените `PORT` на порт вашего MCP-сервера Craftland. Нужен Node.js 20 или новее. Замените исходную запись `craftland_studio` этим прокси, чтобы инструменты не дублировались.

## Настройка

| Переменная | Назначение |
|---|---|
| `CRAFTLAND_MCP_URL` | URL MCP-сервера Craftland (сначала Streamable HTTP, затем SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Вариант через stdio. Если заданы оба, приоритет у команды |
| `CRAFTLAND_PROJECT_DIR` | Папка проекта с `Assets/`; включает файловые инструменты |
| `CRAFTLAND_DENY` | Имена инструментов через запятую, которые нужно скрыть и заблокировать |
| `CRAFTLAND_CACHE_TTL_MS` | По умолчанию `300000`; `0` отключает кэш |
| `CRAFTLAND_TIMEOUT_MS` | По умолчанию `600000` |

## Статус

Прокси покрыт автоматическими тестами против имитации upstream-сервера. **Сквозная** проверка на реальной установке Craftland Studio **ещё не проводилась**. Если вы столкнётесь с проблемой, пожалуйста, [создайте issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues).

## Документация (на английском)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [llms.txt](../../llms.txt)

---

<div align="center">

Лицензия MIT

</div>
