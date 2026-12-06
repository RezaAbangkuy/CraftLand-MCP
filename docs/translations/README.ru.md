<div align="center">

# CraftLand MCP

**Прозрачный MCP-прокси для Craftland Studio.**
Меньше обращений туда и обратно. Меньше контекста. Все инструменты на месте.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | **Русский**

</div>

---

CraftLand MCP стоит между вашим ИИ-агентом и MCP-сервером `craftland_studio`. Он зеркалирует все инструменты, ресурсы и промпты и добавляет пакетное выполнение, поиск инструментов, кэш чтения, файловые инструменты и диагностику консоли, чтобы агенту требовалось меньше запросов и меньше контекста.

> Проект сообщества. CraftLand MCP не является официальным продуктом Garena, не связан с Garena и не одобрен Garena.

> Этот перевод сокращённый. Полная документация на английском; при расхождениях приоритет у английской версии.

## Зачем это нужно

| Без прокси | С CraftLand MCP |
|---|---|
| Один вызов инструмента за обращение | `CraftLand_batch` выполняет до 50 вызовов в одном запросе |
| Агент загружает все 104 схемы, чтобы найти нужный инструмент | `CraftLand_find_tools` ищет по ключевому слову или категории |
| Одни и те же статические запросы повторяются | Кэш чтения отвечает на них пять минут, любая запись очищает кэш |
| Чтобы изменить скрипт на диске, нужно закрыть редактор | `CraftLand_write_asset` сохраняет, делает резервную копию, записывает, обновляет и проверяет файл при открытом редакторе |
| Неудачную правку трудно отменить | Прежняя версия сохраняется в резервную копию (хранятся 50 последних), а `CraftLand_restore_asset` её возвращает |
| Файлы изменились после `git pull` | `CraftLand_sync_assets` находит их и обновляет одним вызовом |
| Нужно понять, где что-то используется | `CraftLand_search_assets` возвращает файл и строку |
| Нужно понять, почему ломается игра | `CraftLand_diagnose` собирает проект, читает консоль, группирует повторы и показывает строку исходного кода, на которую указывает каждая ошибка |
| Разрушительные инструменты всегда доступны | `CRAFTLAND_DENY` скрывает и блокирует перечисленные вами, в том числе внутри `CraftLand_batch` |

## Быстрый старт

Нужны Node.js 20 или новее и git. Клонировать репозиторий и выполнять `npm install` не нужно. Замените `PORT` на порт вашего MCP-сервера Craftland.

```bash
# 1. Проверьте подключение (заодно заполняется кэш npx, поэтому первый запуск в клиенте будет быстрым)
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. Добавьте в клиент (пример для Claude Code)
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Замените исходную запись `craftland_studio` этим прокси, чтобы инструменты не дублировались. Другие клиенты (Codex, Cursor, VS Code и т. д.) описаны в [разделе Setup английского README](../../README.md#setup).

### Попросите ИИ установить за вас

Не хотите править конфигурационные файлы вручную? Вставьте этот промпт в своего ИИ-агента (Claude Code, Codex, Cursor, ...), и он выполнит установку за вас.

```text
Установи CraftLand MCP на мой компьютер.
Репозиторий: https://github.com/RezaAbangkuy/CraftLand-MCP

КАК РАБОТАТЬ
- Делай сам, если можешь. Если нет, веди меня по одному шагу за сообщение.
- Отвечай коротко. Подбирай команды под мою ОС.

ШАГИ
1. Убедись, что установлены Node.js 20+ и Git.
2. Открой MCP-конфигурацию моего ИИ-приложения.
3. Возьми адрес из существующей записи "craftland_studio".
   Если её нет, спроси меня. Не угадывай порт.
4. Сделай резервную копию конфигурации, затем выполни раздел "Install (for AI agents)" из
   https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
5. Замени только запись "craftland_studio" и задай:
   CRAFTLAND_PREFIX=on
   CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove
6. Запусти doctor и сообщи мне результат.
7. Попроси меня закрыть и снова открыть приложение, затем попробуй CraftLand_find_tools.

ПРАВИЛА
- Не трогай другие MCP-серверы.
- Не удаляй файлы без разрешения.
- Никогда не показывай токены и секреты.
```

## Инструменты

Прокси предоставляет все инструменты Craftland (**104**), а также **3** инструмента самого прокси (`CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose`) и **4** файловых инструмента (`CraftLand_write_asset`, `CraftLand_restore_asset`, `CraftLand_sync_assets`, `CraftLand_search_assets`), всего **111**. Файловые инструменты появляются, только если задан `CRAFTLAND_PROJECT_DIR`. Полный список в [каталоге инструментов](../tools.md), а единая таблица всех 111 инструментов в [индексе инструментов](../tool-index.md).

## Настройка

| Переменная | Назначение |
|---|---|
| `CRAFTLAND_MCP_URL` | URL MCP-сервера Craftland (сначала Streamable HTTP, затем SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Вариант через stdio. Если задан ещё и URL, приоритет у команды |
| `CRAFTLAND_MCP_HEADERS` | JSON-объект с дополнительными HTTP-заголовками, например токеном авторизации. Только в режиме URL |
| `CRAFTLAND_DENY` | Имена инструментов через запятую, которые нужно скрыть и заблокировать |
| `CRAFTLAND_TIMEOUT_MS` | По умолчанию `600000`; тайм-аут одного вызова, сбрасывается, когда сервер сообщает о прогрессе |
| `CRAFTLAND_CACHE_TTL_MS` | По умолчанию `300000`; `0` отключает кэш |
| `CRAFTLAND_CONNECT_WAIT_MS` | По умолчанию `8000`; сколько прокси ждёт Craftland при запуске. После этого он всё равно начинает работать (в списке только инструменты `CraftLand_*`) и продолжает повторять попытки в фоне. `0` означает ждать и сразу завершаться ошибкой |
| `CRAFTLAND_HEARTBEAT_MS` | По умолчанию `15000`; интервал отправки клиенту пингов о прогрессе, пока выполняется вызов. `0` отключает их |
| `CRAFTLAND_CREDIT` | По умолчанию `on`; `off` скрывает отображаемое при работе указание автора |
| `CRAFTLAND_PROJECT_DIR` | Папка проекта с `Assets/`; включает файловые инструменты |
| `CRAFTLAND_LOG_DELAY_MS` | По умолчанию `1000`; пауза перед чтением ошибок редактора после обновления или сборки |
| `CRAFTLAND_SEARCH_DIRS` | Дополнительные папки проектов, в которых также ищет `CraftLand_search_assets`. Разделитель `;` в Windows и `:` в остальных системах |

Все параметры: [Configuration](../configuration.md).

## Статус

Прокси покрыт автоматическими тестами против имитации upstream-сервера. **Сквозная** проверка на реальной установке Craftland Studio **ещё не проводилась**. Если вы столкнётесь с проблемой, пожалуйста, [создайте issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) на индонезийском или английском.

## Документация (на английском)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Tool index](../tool-index.md) · [Search](../search.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [License](../../LICENSE) · [Notice](../../NOTICE) · [llms.txt](../../llms.txt)

---

<div align="center">

Лицензия Apache 2.0. Создан RezaResduy ([@RezaAbangkuy](https://github.com/RezaAbangkuy)) вместе с индонезийским сообществом Craftland. Сохраняйте файлы [LICENSE](../../LICENSE) и [NOTICE](../../NOTICE) в каждой копии и форке.

</div>
