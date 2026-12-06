<div align="center">

# CraftLand MCP

**Craftland Studio 向けの透過 MCP プロキシ。**
往復を減らし、コンテキストを節約。すべてのツールはそのまま使えます。

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | **日本語** | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Português (BR)](README.pt-BR.md) | [Русский](README.ru.md)

</div>

---

CraftLand MCP は、AI エージェントと `craftland_studio` MCP サーバーの間に入ります。すべてのツール、リソース、プロンプトをミラーリングし、バッチ実行、ツール検索、読み取りキャッシュ、ファイルツール、コンソール診断を追加することで、エージェントのリクエスト数とコンテキスト消費を減らします。

> コミュニティプロジェクトです。CraftLand MCP は Garena の公式製品ではなく、Garena とは提携しておらず、Garena の承認も受けていません。

> この翻訳は要約版です。完全なドキュメントは英語です。内容に相違がある場合は英語版が優先されます。

## なぜ使うのか

| プロキシなし | CraftLand MCP あり |
|---|---|
| 1 回の往復につきツール呼び出しは 1 つ | `CraftLand_batch` が 1 回のリクエストで最大 50 件の呼び出しを実行 |
| 目的のツールを探すために 104 個すべてのスキーマを読み込む | `CraftLand_find_tools` がキーワードやカテゴリで検索 |
| 同じ静的な問い合わせを何度も繰り返す | 読み取りキャッシュが 5 分間応答し、書き込みがあるとキャッシュは消去される |
| ディスク上のスクリプトを編集するにはエディターを閉じる必要がある | `CraftLand_write_asset` がエディターを開いたまま、保存、バックアップ、書き込み、更新、検証を行う |
| 間違った編集を元に戻しにくい | 以前のバージョンをバックアップし（最新 50 件を保持）、`CraftLand_restore_asset` で復元 |
| `git pull` でファイルが変わった | `CraftLand_sync_assets` が該当ファイルを見つけて 1 回の呼び出しで更新 |
| どこで使われているか探したい | `CraftLand_search_assets` がファイルと行を返す |
| ゲームが壊れる原因を知りたい | `CraftLand_diagnose` がビルドし、コンソールを読み、重複を集約して、各エラーが指すソース行を表示 |
| 破壊的なツールにいつでもアクセスできる | `CRAFTLAND_DENY` が指定したツールを非表示にしてブロック（`CraftLand_batch` 内も同様） |

## クイックスタート

Node.js 20 以降と git が必要です。clone も `npm install` も不要です。`PORT` は Craftland MCP サーバーのポート番号に置き換えてください。

```bash
# 1. 接続を確認（npx キャッシュも作られるので、クライアントでの初回起動が速くなります）
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. クライアントに追加（Claude Code の例）
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

ツールが二重に表示されないよう、元の `craftland_studio` のエントリをこのプロキシに置き換えてください。他のクライアント（Codex、Cursor、VS Code など）は、[英語版 README の Setup](../../README.md#setup) を参照してください。

### AI にインストールを任せる

設定ファイルを手で編集したくない場合は、このプロンプトを AI エージェント（Claude Code、Codex、Cursor など）に貼り付けてください。セットアップを代わりに行ってくれます。

```text
私の PC に CraftLand MCP をインストールしてください。
リポジトリ: https://github.com/RezaAbangkuy/CraftLand-MCP

進め方
- できるなら自分で実行してください。できない場合は、1 メッセージにつき 1 ステップずつ案内してください。
- 簡潔に答えてください。コマンドは私の OS に合わせてください。

手順
1. Node.js 20 以上と Git がインストールされているか確認してください。
2. 私の AI アプリの MCP 設定を開いてください。
3. 既存の "craftland_studio" エントリからアドレスを取得してください。
   なければ私に聞いてください。ポートを推測しないでください。
4. 設定をバックアップし、次の "Install (for AI agents)" セクションに従ってください:
   https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
5. "craftland_studio" エントリだけを置き換え、次を設定してください:
   CRAFTLAND_PREFIX=on
   CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove
6. doctor を実行して結果を教えてください。
7. アプリを終了して開き直すよう私に伝え、その後 CraftLand_find_tools を試してください。

ルール
- 他の MCP サーバーには触れないでください。
- 確認なしにファイルを削除しないでください。
- トークンや機密情報は絶対に表示しないでください。
```

## ツール

プロキシは Craftland のすべてのツール（**104** 個）に加え、プロキシツール **3** 個（`CraftLand_batch`、`CraftLand_find_tools`、`CraftLand_diagnose`）とファイルツール **4** 個（`CraftLand_write_asset`、`CraftLand_restore_asset`、`CraftLand_sync_assets`、`CraftLand_search_assets`）を公開し、合計 **111** 個になります。ファイルツールは `CRAFTLAND_PROJECT_DIR` を設定したときだけ表示されます。全一覧は[ツールカタログ](../tools.md)、111 個すべてを 1 つの表にまとめたものは[ツールインデックス](../tool-index.md)にあります。

## 設定

| 変数 | 役割 |
|---|---|
| `CRAFTLAND_MCP_URL` | Craftland MCP サーバーの URL（まず Streamable HTTP、次に SSE を試行） |
| `CRAFTLAND_MCP_COMMAND`、`CRAFTLAND_MCP_ARGS` | stdio による接続方法。URL も設定されている場合は command が優先 |
| `CRAFTLAND_MCP_HEADERS` | 追加の HTTP ヘッダーを表す JSON オブジェクト（認証トークンなど）。URL モードのみ |
| `CRAFTLAND_DENY` | 非表示にしてブロックするツール名（カンマ区切り） |
| `CRAFTLAND_TIMEOUT_MS` | 既定値 `600000`。1 回の呼び出しのタイムアウトで、サーバーが進捗を報告するとリセットされる |
| `CRAFTLAND_CACHE_TTL_MS` | 既定値 `300000`。`0` でキャッシュを無効化 |
| `CRAFTLAND_CONNECT_WAIT_MS` | 既定値 `8000`。起動時にプロキシが Craftland を待つ時間。経過後もプロキシは動作を開始し（`CraftLand_*` ツールのみ表示）、バックグラウンドで再試行を続ける。`0` は待機して即座に失敗 |
| `CRAFTLAND_HEARTBEAT_MS` | 既定値 `15000`。呼び出しの実行中にクライアントへ進捗 ping を送る間隔。`0` で無効化 |
| `CRAFTLAND_CREDIT` | 既定値 `on`。`off` にすると実行時に表示される作者クレジットを非表示にする |
| `CRAFTLAND_PROJECT_DIR` | `Assets/` を含むプロジェクトフォルダー。設定するとファイルツールが有効になる |
| `CRAFTLAND_LOG_DELAY_MS` | 既定値 `1000`。更新やビルドの後、エディターのエラーを読むまでの待機時間 |
| `CRAFTLAND_SEARCH_DIRS` | `CraftLand_search_assets` が追加で検索するプロジェクトフォルダー。区切りは Windows では `;`、それ以外では `:` |

すべてのオプションは [Configuration](../configuration.md) を参照してください。

## ステータス

プロキシは、モックのアップストリームサーバーを使った自動テストでカバーされています。実際の Craftland Studio 環境での**エンドツーエンドの検証はまだ行われていません**。問題が起きた場合は、インドネシア語または英語で [issue を作成](https://github.com/RezaAbangkuy/CraftLand-MCP/issues)してください。

## ドキュメント（英語）

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Tool index](../tool-index.md) · [Search](../search.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [License](../../LICENSE) · [Notice](../../NOTICE) · [llms.txt](../../llms.txt)

---

<div align="center">

Apache 2.0 ライセンス。作者は RezaResduy（[@RezaAbangkuy](https://github.com/RezaAbangkuy)）で、インドネシアの Craftland コミュニティとともに作られました。コピーや fork を配布する際は、[LICENSE](../../LICENSE) と [NOTICE](../../NOTICE) を必ず同梱してください。

</div>
