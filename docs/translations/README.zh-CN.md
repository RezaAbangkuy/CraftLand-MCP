<div align="center">

# CraftLand MCP

**面向 Craftland Studio 的透明 MCP 代理。**
更少的往返，更少的上下文占用，所有工具原样保留。

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | **简体中文** | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP 位于你的 AI 代理与 `craftland_studio` MCP 服务器之间。它会镜像所有工具、资源和提示词，并额外提供批量调用、工具搜索、读取缓存和文件工具，让代理减少往返次数、节省上下文。

> 本译文为精简版，完整文档为英文。如有出入，以英文版为准。

## 为什么使用

| 不使用代理 | 使用 CraftLand MCP |
|---|---|
| 每次往返只能调用一个工具 | `CraftLand_batch` 一次请求最多执行 50 个调用 |
| 代理要加载全部 104 个工具 schema 才能找到合适的 | `CraftLand_find_tools` 按关键词或类别搜索 |
| 重复查询相同的静态信息 | 读取缓存在五分钟内直接返回 |
| 修改磁盘上的脚本必须先关闭编辑器 | `CraftLand_write_asset` 在编辑器保持打开时直接修改 |
| 具有破坏性的工具始终可用 | `CRAFTLAND_DENY` 隐藏并拦截你列出的工具 |

## 快速开始

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

将 `PORT` 替换为你的 Craftland MCP 服务器端口。需要 Node.js 20 或更高版本。请用本代理替换原来的 `craftland_studio` 条目，避免工具重复出现。

## 配置

| 变量 | 作用 |
|---|---|
| `CRAFTLAND_MCP_URL` | Craftland MCP 服务器的 URL（先尝试 Streamable HTTP，再尝试 SSE） |
| `CRAFTLAND_MCP_COMMAND`、`CRAFTLAND_MCP_ARGS` | stdio 方式。两者同时设置时优先使用 command |
| `CRAFTLAND_PROJECT_DIR` | 包含 `Assets/` 的项目文件夹；设置后启用文件工具 |
| `CRAFTLAND_DENY` | 以逗号分隔的、需要隐藏并拦截的工具名 |
| `CRAFTLAND_CACHE_TTL_MS` | 默认 `300000`；设为 `0` 关闭缓存 |
| `CRAFTLAND_TIMEOUT_MS` | 默认 `600000` |

## 状态

本代理已通过针对模拟上游服务器的自动化测试，但**尚未**在真实的 Craftland Studio 安装上完成端到端验证。如果遇到问题，欢迎[提交 issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues)。

## 文档（英文）

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [llms.txt](../../llms.txt)

---

<div align="center">

MIT 许可证

</div>
