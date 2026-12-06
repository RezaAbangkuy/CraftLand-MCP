<div align="center">

# CraftLand MCP

**Um proxy MCP transparente para o Craftland Studio.**
Menos idas e vindas. Menos contexto. Todas as ferramentas continuam lá.

[![CI](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml/badge.svg)](https://github.com/RezaAbangkuy/CraftLand-MCP/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](../../LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-339933.svg)](../../package.json)
[![MCP](https://img.shields.io/badge/protocol-MCP-6f42c1.svg)](https://modelcontextprotocol.io)

[English](../../README.md) | [Bahasa Indonesia](../../README.id.md) | [Bahasa Melayu](README.ms.md) | [简体中文](README.zh-CN.md) | [日本語](README.ja.md) | [العربية](README.ar.md) | [Español](README.es.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | **Português (BR)** | [Русский](README.ru.md)

</div>

---

O CraftLand MCP fica entre o seu agente de IA e o servidor MCP `craftland_studio`. Ele espelha todas as ferramentas, recursos e prompts e adiciona execução em lote, busca de ferramentas, cache de leitura e ferramentas de arquivos, para que o agente faça menos idas e vindas e gaste menos contexto.

> Esta tradução é um resumo. A documentação completa está em inglês; em caso de divergência, vale a versão em inglês.

## Por que usar

| Sem o proxy | Com o CraftLand MCP |
|---|---|
| Uma chamada de ferramenta por viagem | `CraftLand_batch` executa até 50 chamadas em uma única requisição |
| O agente carrega os 104 esquemas para achar a ferramenta certa | `CraftLand_find_tools` busca por palavra-chave ou categoria |
| As mesmas consultas estáticas se repetem | O cache de leitura responde por cinco minutos |
| Editar um script no disco exige fechar o editor | `CraftLand_write_asset` edita com o editor aberto |
| Ferramentas destrutivas estão sempre ao alcance | `CRAFTLAND_DENY` oculta e bloqueia as que você listar |

## Início rápido

```bash
git clone https://github.com/RezaAbangkuy/CraftLand-MCP.git && cd CraftLand-MCP && npm install
claude mcp add craftland -e CRAFTLAND_MCP_URL=http://localhost:PORT/mcp -- node "$(pwd)/src/index.js"
```

Substitua `PORT` pela porta do seu servidor MCP do Craftland. Requer Node.js 20 ou superior. Troque a entrada original `craftland_studio` por este proxy para que as ferramentas não apareçam duplicadas.

## Configuração

| Variável | Função |
|---|---|
| `CRAFTLAND_MCP_URL` | URL do servidor MCP do Craftland (primeiro Streamable HTTP, depois SSE) |
| `CRAFTLAND_MCP_COMMAND`, `CRAFTLAND_MCP_ARGS` | Alternativa via stdio. Se ambas forem definidas, o comando vence |
| `CRAFTLAND_PROJECT_DIR` | Pasta do projeto que contém `Assets/`; ativa as ferramentas de arquivos |
| `CRAFTLAND_DENY` | Nomes de ferramentas separados por vírgula a ocultar e bloquear |
| `CRAFTLAND_CACHE_TTL_MS` | Padrão `300000`; `0` desativa o cache |
| `CRAFTLAND_TIMEOUT_MS` | Padrão `600000` |

## Status

O proxy é coberto por testes automatizados contra um servidor upstream simulado. Ele **ainda não** foi verificado de ponta a ponta em uma instalação real do Craftland Studio. Se encontrar algum problema, por favor [abra uma issue](https://github.com/RezaAbangkuy/CraftLand-MCP/issues).

## Documentação (em inglês)

[Configuration](../configuration.md) · [Tool catalog](../tools.md) · [Contributing](../../CONTRIBUTING.md) · [Security](../../SECURITY.md) · [Changelog](../../CHANGELOG.md) · [llms.txt](../../llms.txt)

---

<div align="center">

Licença MIT

</div>
