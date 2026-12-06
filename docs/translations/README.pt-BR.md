<div align="center">

# CraftLand MCP

**Proxy MCP transparente para o Craftland Studio.**
Menos idas e vindas. Menos contexto. Todas as ferramentas continuam lá.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: Apache 2.0](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Português (BR)** | [Русский](README.ru.md)

</div>

---

O CraftLand MCP fica entre o seu agente de IA e o servidor MCP `craftland_studio`. Ele espelha todas as ferramentas, recursos e prompts e acrescenta execução em lote, busca de ferramentas, cache de leitura, ferramentas de arquivos e diagnóstico do console, para que o agente precise de menos requisições e de menos contexto.

> Projeto da comunidade. O CraftLand MCP não é um produto oficial da Garena e não é afiliado nem endossado pela Garena.

> Esta tradução é resumida. A documentação completa está em inglês; em caso de divergência, vale a versão em inglês.

## Por que usar

| Sem proxy | Com CraftLand MCP |
|---|---|
| Uma chamada de ferramenta por ida e volta | `CraftLand_batch` executa até 50 chamadas em uma única requisição |
| O agente carrega os 104 esquemas de ferramentas para achar a certa | `CraftLand_find_tools` busca por palavra-chave ou categoria |
| As mesmas consultas estáticas se repetem | O cache de leitura responde por cinco minutos e qualquer escrita o esvazia |
| Editar um script no disco exige fechar o editor | `CraftLand_write_asset` salva, faz backup, grava, atualiza e verifica com o editor aberto |
| Uma edição errada é difícil de desfazer | A versão anterior é copiada (as 50 mais recentes são mantidas) e `CraftLand_restore_asset` a restaura |
| Arquivos alterados depois de um `git pull` | `CraftLand_sync_assets` encontra e atualiza esses arquivos em uma única chamada |
| Descobrir onde algo é usado | `CraftLand_search_assets` retorna o arquivo e a linha |
| Descobrir por que o jogo quebra | `CraftLand_diagnose` compila, lê o console, agrupa mensagens repetidas e mostra a linha de código para a qual cada erro aponta |
| Ferramentas destrutivas sempre acessíveis | `CRAFTLAND_DENY` oculta e bloqueia as que você listar, inclusive dentro de `CraftLand_batch` |

## Início rápido

Exige Node.js 20 ou superior e git. Sem clone e sem `npm install`. Troque `PORT` pela porta do seu servidor MCP do Craftland.

```bash
# 1. Verifique a conexão (também preenche o cache do npx, então a primeira inicialização no seu cliente é rápida)
CRAFTLAND_MCP_URL=http://localhost:PORT/mcp npx -y github:RezaAbangkuy/CraftLand-MCP doctor

# 2. Adicione ao seu cliente (exemplo com Claude Code)
claude mcp add craftland --scope user -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- npx -y github:RezaAbangkuy/CraftLand-MCP
```

Substitua a entrada original `craftland_studio` por este proxy para que as ferramentas não apareçam duplicadas. Para outros clientes (Codex, Cursor, VS Code e outros), veja [Setup no README em inglês](../../README.md#setup).

### Peça para sua IA instalar

Não quer editar arquivos de configuração à mão? Cole este prompt no seu agente de IA (Claude Code, Codex, Cursor, ...) e ele fará a instalação por você.

```text
Instale o CraftLand MCP no meu PC.
Repo: https://github.com/RezaAbangkuy/CraftLand-MCP

COMO TRABALHAR
- Faça você mesmo se puder. Se não, me guie um passo por mensagem.
- Seja breve. Adapte os comandos ao meu sistema operacional.

PASSOS
1. Verifique se Node.js 20+ e Git estão instalados.
2. Abra a configuração MCP do meu aplicativo de IA.
3. Pegue o endereço da entrada "craftland_studio" existente.
   Se não houver, pergunte. Não adivinhe a porta.
4. Faça backup da configuração e siga a seção "Install (for AI agents)" de
   https://raw.githubusercontent.com/RezaAbangkuy/CraftLand-MCP/main/llms.txt
5. Substitua somente a entrada "craftland_studio" e defina:
   CRAFTLAND_PREFIX=on
   CRAFTLAND_DENY=asset-delete,fc-asset-registration-remove
6. Rode o doctor e me diga o resultado.
7. Peça para eu fechar e reabrir o aplicativo e depois teste CraftLand_find_tools.

REGRAS
- Não mexa em outros servidores MCP.
- Não apague arquivos sem perguntar.
- Nunca exiba tokens ou segredos.
```

## Ferramentas

O proxy expõe todas as ferramentas do Craftland (**104**), mais **3** ferramentas do proxy (`CraftLand_batch`, `CraftLand_find_tools`, `CraftLand_diagnose`) e **4** ferramentas de arquivos (`CraftLand_write_asset`, `CraftLand_restore_asset`, `CraftLand_sync_assets`, `CraftLand_search_assets`), **111** no total. As ferramentas de arquivos só aparecem quando `CRAFTLAND_PROJECT_DIR` está definido. A lista completa está no [catálogo de ferramentas](../tools.md) e uma única tabela com as 111 ferramentas está no [índice de ferramentas](../tool-index.md).

## Configuração

| Variável | Função |
|---|---|
| `CRAFTLAND_MCP_URL` | URL do servidor MCP do Craftland (primeiro Streamable HTTP, depois SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Alternativa via stdio. Se uma URL também estiver definida, o comando tem prioridade |
| `CRAFTLAND_MCP_HEADERS` | Objeto JSON com cabeçalhos HTTP extras, por exemplo um token de autenticação. Somente no modo URL |
| `CRAFTLAND_DENY` | Nomes de ferramentas separados por vírgula para ocultar e bloquear |
| `CRAFTLAND_TIMEOUT_MS` | Padrão `600000`; tempo limite por chamada, reiniciado quando o servidor informa progresso |
| `CRAFTLAND_CACHE_TTL_MS` | Padrão `300000`; `0` desliga o cache |
| `CRAFTLAND_CONNECT_WAIT_MS` | Padrão `8000`; quanto o proxy espera pelo Craftland ao iniciar. Depois disso ele passa a atender mesmo assim (apenas as ferramentas `CraftLand_*` são listadas) e continua tentando em segundo plano. `0` espera e falha imediatamente |
| `CRAFTLAND_HEARTBEAT_MS` | Padrão `15000`; intervalo dos pings de progresso enviados ao cliente enquanto uma chamada roda. `0` desativa |
| `CRAFTLAND_CREDIT` | Padrão `on`; `off` oculta o crédito do criador exibido em tempo de execução |
| `CRAFTLAND_PROJECT_DIR` | Pasta do projeto que contém `Assets/`; ativa as ferramentas de arquivos |
| `CRAFTLAND_LOG_DELAY_MS` | Padrão `1000`; espera antes de ler os erros do editor após uma atualização ou compilação |
| `CRAFTLAND_SEARCH_DIRS` | Pastas de projeto extras que `CraftLand_search_assets` também pesquisa. Separe com `;` no Windows e `:` nos demais |

Todas as opções: [Configuration](../configuration.md).

## Status

O proxy é coberto por testes automatizados executados contra um servidor upstream simulado. Ele **ainda não** foi verificado de ponta a ponta em uma instalação real do Craftland Studio. Se você encontrar um problema, [abra uma issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues) em indonésio ou em inglês.

## Documentação (em inglês)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Tool index](../tool-index.md) · [Search](../search.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [License](../../LICENSE) · [Notice](../../NOTICE) · [llms.txt](../../llms.txt)

---

<div align="center">

Licenciado sob Apache 2.0. Criado por RezaResduy ([@RezaAbangkuy](https://github.com/RezaAbangkuy)) junto com a comunidade indonésia do Craftland. Mantenha os arquivos [LICENSE](../../LICENSE) e [NOTICE](../../NOTICE) em cada cópia e fork.

</div>
