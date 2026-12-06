<div align="center">

# CraftLand MCP

**Craftland Studio 向けの透過的な MCP プロキシ。**
やり取りを減らし、コンテキストを節約。すべてのツールはそのまま使えます。

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | **日本語** | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP は、AI エージェントと `craftland_studio` MCP サーバーの間に入ります。すべてのツール、リソース、プロンプトをミラーし、バッチ実行、ツール検索、読み取りキャッシュ、ファイルツールを追加することで、エージェントのやり取りの回数とコンテキスト消費を減らします。

> この翻訳は要約版です。詳細なドキュメントは英語版を参照してください。内容に差異がある場合は英語版が優先されます。

## 使う理由

| プロキシなし | CraftLand MCP あり |
|---|---|
| やり取りのたびにツール呼び出しは 1 回 | `CraftLand_batch` が 1 回のリクエストで最大 50 件を実行 |
| 適切なツールを探すために 104 個のスキーマを読み込む | `CraftLand_find_tools` がキーワードやカテゴリで検索 |
| 同じ静的な問い合わせを繰り返す | 読み取りキャッシュが 5 分間応答 |
| ディスク上のスクリプトを編集するにはエディタを閉じる必要がある | `CraftLand_write_asset` ならエディタを開いたまま編集可能 |
| 破壊的なツールがいつでも呼べる | `CRAFTLAND_DENY` で指定したツールを非表示にしてブロック |

## クイックスタート

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

`PORT` は Craftland MCP サーバーのポートに置き換えてください。Node.js 20 以上が必要です。ツールが二重に表示されないよう、元の `craftland_studio` エントリをこのプロキシに置き換えてください。

## 設定

| 変数 | 内容 |
|---|---|
| `CRAFTLAND_MCP_URL` | Craftland MCP サーバーの URL（Streamable HTTP を試し、次に SSE） |
| `CRAFTLAND_MCP_COMMAND`、`CRAFTLAND_MCP_ARGS` | stdio 方式。両方設定した場合は command が優先 |
| `CRAFTLAND_PROJECT_DIR` | `Assets/` を含むプロジェクトフォルダ。設定するとファイルツールが有効に |
| `CRAFTLAND_DENY` | 非表示にしてブロックするツール名（カンマ区切り） |
| `CRAFTLAND_CACHE_TTL_MS` | 既定値 `300000`。`0` でキャッシュ無効 |
| `CRAFTLAND_TIMEOUT_MS` | 既定値 `600000` |

## ステータス

このプロキシは模擬アップストリームサーバーに対する自動テストでカバーされています。実際の Craftland Studio 環境でのエンドツーエンド検証は**まだ行われていません**。問題が見つかった場合は [issue を作成](https://github.com/RezaAbangkuy/CraftLand-MCP/issues)してください。

## ドキュメント（英語）

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [llms.txt](../../llms.txt)

---

<div align="center">

MIT ライセンス

</div>
