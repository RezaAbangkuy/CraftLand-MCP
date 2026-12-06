<div align="center">

# CraftLand MCP

**面向 Craftland Studio 的透明 MCP 代理。**
更少的往返，更少的上下文占用，所有工具原样保留。

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | **简体中文** | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP 位于你的 AI 代理与 `craftland_studio` MCP 服务器之间。它会镜像所有工具、资源和提示词，并额外提供批量调用、工具搜索、读取缓存、文件工具和控制台诊断，让代理减少往返次数、节省上下文。

> 社区项目。CraftLand MCP 不是 Garena 的官方产品，与 Garena 没有关联，也未获得 Garena 的认可。

> 本译文为精简版，完整文档为英文。如有出入，以英文版为准。

## 为什么使用

| 不使用代理 | 使用 CraftLand MCP |
|---|---|
| 每次往返只能调用一个工具 | `CraftLand_batch` 一次请求最多执行 50 个调用 |
| 代理要加载全部 104 个工具 schema 才能找到合适的 | `CraftLand_find_tools` 按关键词或类别搜索 |
| 重复查询相同的静态信息 | 读取缓存五分钟内直接返回，任何写入都会清空缓存 |
| 修改磁盘上的脚本必须先关闭编辑器 | `CraftLand_write_asset` 在编辑器保持打开时完成保存、备份、写入、刷新和校验 |
| 改错了很难撤销 | 先备份旧版本（保留最近 50 个），再用 `CraftLand_restore_asset` 还原 |
| `git pull` 之后文件已变更 | `CraftLand_sync_assets` 一次调用找出并刷新这些文件 |
| 想知道某处在哪里被使用 | `CraftLand_search_assets` 返回文件和行号 |
| 想知道游戏为什么出问题 | `CraftLand_diagnose` 执行构建、读取控制台、合并重复消息，并显示每条错误所指向的源码行 |
| 破坏性工具始终可用 | `CRAFTLAND_DENY` 隐藏并拦截你列出的工具，在 `CraftLand_batch` 中同样有效 |

## 快速开始

需要 Node.js 20 或更高版本以及 git。无需 clone，也无需 `npm install`。请将 `PORT` 替换为你的 Craftland MCP 服务器端口。

```bash
# 1. 检查连接（同时填充 npx 缓存，让客户端首次启动更快）
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. 添加到你的客户端（以 Claude Code 为例）
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

请用这个代理替换原来的 `craftland_studio` 条目，避免工具重复出现。其他客户端（Codex、Cursor、VS Code 等）请参阅[英文 README 的 Setup 部分](../../README.md#setup)。

### 让 AI 帮你安装

不想手动编辑配置文件？把下面的提示词粘贴给你的 AI 代理（Claude Code、Codex、Cursor 等），让它替你完成安装。

```text
请在我的电脑上安装 CraftLand MCP。
仓库：https://github.com/RezaAbangkuy/CraftLand-MCP

工作方式
- 能自己做就自己做。做不到的话，每条消息只指导我一步。
- 回答简短。命令要匹配我的操作系统。

步骤
1. 确认已安装 Node.js 20+ 和 Git。
2. 打开我的 AI 应用的 MCP 配置。
3. 从已有的 "craftland_studio" 条目中获取地址。
   如果没有，请问我。不要猜端口。
4. 备份配置，然后按照下面链接中的 "Install (for AI agents)" 部分操作：
   https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
5. 只替换 "craftland_studio" 条目，并设置：
   CRAFTLAND_PREFIX=on
   CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove
6. 运行 doctor 并告诉我结果。
7. 让我退出并重新打开应用，然后试用 CraftLand_find_tools。

规则
- 不要动其他 MCP 服务器。
- 未经询问不要删除文件。
- 绝不显示令牌或机密。
```

## 工具

代理会暴露 Craftland 的全部工具（**104** 个），另有 **3** 个代理工具（`CraftLand_batch`、`CraftLand_find_tools`、`CraftLand_diagnose`）和 **4** 个文件工具（`CraftLand_write_asset`、`CraftLand_restore_asset`、`CraftLand_sync_assets`、`CraftLand_search_assets`），共 **111** 个。文件工具仅在设置了 `CRAFTLAND_PROJECT_DIR` 时才会出现。完整列表见[工具目录](../tools.md)，全部 111 个工具的汇总表见[工具索引](../tool-index.md)。

## 配置

| 变量 | 作用 |
|---|---|
| `CRAFTLAND_MCP_URL` | Craftland MCP 服务器的 URL（先尝试 Streamable HTTP，再尝试 SSE） |
| `CRAFTLAND_MCP_COMMAND`、`CRAFTLAND_MCP_ARGS` | stdio 方式。如果同时设置了 URL，则优先使用 command |
| `CRAFTLAND_MCP_HEADERS` | 额外 HTTP 请求头的 JSON 对象，例如认证令牌。仅限 URL 模式 |
| `CRAFTLAND_DENY` | 以逗号分隔、需要隐藏并拦截的工具名 |
| `CRAFTLAND_TIMEOUT_MS` | 默认 `600000`；单次调用的超时，服务器报告进度时会重新计时 |
| `CRAFTLAND_CACHE_TTL_MS` | 默认 `300000`；`0` 表示关闭缓存 |
| `CRAFTLAND_CONNECT_WAIT_MS` | 默认 `8000`；启动时代理等待 Craftland 的时长。超时后代理照常提供服务（只列出 `CraftLand_*` 工具），并在后台持续重试。`0` 表示等待并快速失败 |
| `CRAFTLAND_HEARTBEAT_MS` | 默认 `15000`；调用执行期间向客户端发送进度心跳的间隔。`0` 表示关闭 |
| `CRAFTLAND_CREDIT` | 默认 `on`；设为 `off` 可隐藏运行时显示的作者署名 |
| `CRAFTLAND_PROJECT_DIR` | 包含 `Assets/` 的项目文件夹；设置后启用文件工具 |
| `CRAFTLAND_LOG_DELAY_MS` | 默认 `1000`；刷新或构建之后读取编辑器错误前的等待时间 |
| `CRAFTLAND_SEARCH_DIRS` | `CraftLand_search_assets` 额外搜索的项目文件夹。Windows 上用 `;` 分隔，其他系统用 `:` |

全部选项见 [Configuration](../configuration.md)。

## 状态

代理已有针对模拟上游服务器的自动化测试覆盖。**尚未**在真实的 Craftland Studio 安装上完成端到端验证。如遇问题，欢迎[提交 issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues)，可使用印尼语或英语。

## 文档（英文）

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Tool index](../tool-index.md) · [Search](../search.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [License](../../LICENSE) · [Notice](../../NOTICE) · [llms.txt](../../llms.txt)

---

<div align="center">

采用 Apache 2.0 许可。由 RezaResduy（[@RezaAbangkuy](https://github.com/RezaAbangkuy)）与印度尼西亚 Craftland 社区共同打造。分发副本或 fork 时，请保留 [LICENSE](../../LICENSE) 和 [NOTICE](../../NOTICE) 文件。

</div>
