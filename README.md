> **Aplicação online:** [https://mvneves-dev.github.io/multiatendimento-com-i-a/](https://mvneves-dev.github.io/multiatendimento-com-i-a/)

﻿# Multiatendimento com IA

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=111)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

Central local-first para organizar conversas multicanal, registrar histórico, distribuir responsáveis e preparar respostas com revisão humana.

## O Problema & A Solução

Atendimentos espalhados por canais e pessoas dificultam acompanhar mensagens pendentes, transferências e contexto. Esta aplicação reúne conversas de WhatsApp, Instagram, site e e-mail em uma caixa local; oferece busca, status, responsáveis, etiquetas, notas privadas e painel por canal. Os exemplos ajudam a explorar o fluxo. As mensagens recebidas podem ser registradas manualmente ou encaminhadas a um backend/webhook configurado.

## Arquitetura & Decisões Técnicas

- **Local-first:** conversas e mensagens são persistidas por coleção no `localStorage`, com prefixo exclusivo e atualização reativa entre abas via `StorageEvent`.
- **Separação de domínio e interface:** `src/lib/` mantém tipos, regras, exemplos e o hook de dados; `src/telas/` reúne Caixa, Conversa, Painel, Roteiro e Ajustes; `src/components/` contém controles de navegação, composição e ações.
- **Tipagem estrita:** TypeScript roda com `strict: true`.
- **Adaptador de IA agnóstico:** a API Chat Completions aceita OpenAI, Groq, OpenRouter e serviços compatíveis, configurados na UI ou por variáveis `VITE_OPENAI_*`. A IA produz rascunhos; não envia mensagens automaticamente.
- **Conector configurável:** um endpoint HTTP recebe POST JSON e token opcional. O registro local de resposta como enviada só acontece depois de uma resposta HTTP bem-sucedida. Recepção automática exige webhook/backend próprio.
- **Canais manuais:** o link do WhatsApp abre a conversa com texto preenchido, para revisão e envio pelo atendente.

```mermaid
flowchart LR
  U[Atendente] --> C[Caixa e filtros]
  C --> V[Conversa e histórico]
  V --> R[Rascunho local]
  V --> W[WhatsApp manual]
  V --> H[Endpoint configurado]
  V --> IA[Assistente de resposta]
  IA --> API[API compatível com OpenAI]
  R --> D[src/lib/dados]
  H --> D
  D --> LS[(localStorage)]
  C --> P[Painel por canal e responsável]
  U --> A[Ajustes: API e conector]
  A --> API
  A --> H
```

## Funcionalidades & Fluxos Principais

- **Caixa:** busca por nome, veículo ou última mensagem; filtros de status, responsável e não lidas; criação manual de conversa.
- **Conversa:** histórico ordenado, indicador de possível lojista, edição de status, transferência entre atendente, especialista e time lojista, etiquetas e exclusão confirmada.
- **Notas e respostas:** notas são internas; respostas podem ser guardadas localmente como rascunho/histórico ou enviadas por conector configurado.
- **Assistente de IA:** usa a conversa para propor uma resposta curta e instruída a não inventar preço, estoque ou prazo. A pessoa pode editar antes de registrar/enviar.
- **WhatsApp manual:** prepara uma mensagem no link `wa.me`; o envio ocorre fora da aplicação.
- **Painel:** contagem de não lidas, abertas, pendentes e resolvidas; gráficos por canal e responsável.
- **Roteiro:** etapas sugeridas de atendimento e respostas rápidas copiáveis.
- **Ajustes:** configura API Key, Base URL, modelo, testa a IA e configura endpoint/token de mensagens; permite remover dados de exemplo.

## Stack Tecnológica

| Tecnologia | Papel | Justificativa |
|---|---|---|
| React 18 | Interface | Componentes e estado das telas. |
| TypeScript 5.6 | Tipagem | Modelos de conversas, mensagens, canais e estados. |
| Vite 5 | Dev server e build | Desenvolvimento local e geração de site estático. |
| Recharts 2 | Gráficos do painel | Visualiza volume por canal e responsável. |
| date-fns 3 | Datas | Formatação das datas e horários nas conversas. |
| Lucide React | Ícones | Identificação visual de canais e ações. |
| React Router DOM 6 | Dependência disponível | O fluxo atual alterna telas por estado React. |
| clsx e tailwind-merge | Utilitários disponíveis | Dependências presentes; classes atuais são compostas diretamente nos componentes. |
| Tailwind CSS via CDN | Estilização | Classes utilitárias usadas nas telas sem compilação própria. |

## Estrutura do Projeto

```text
src/
├── App.tsx                      # Layout e troca entre abas
├── main.tsx                     # Entrada React/Vite
├── nucleo.ts                    # localStorage, IA e endpoint do conector
├── components/
│   ├── Acoes.tsx                # Status, transferência e etiquetas
│   ├── Abas.tsx                 # Navegação móvel
│   ├── CanalIcone.tsx           # Ícones dos canais
│   ├── Compositor.tsx           # Notas, respostas, IA e envio
│   ├── MenuLateral.tsx          # Navegação desktop
│   ├── NovaConversa.tsx         # Cadastro manual de conversa
│   └── PrepararCanais.tsx       # Orientação da caixa vazia
├── lib/
│   ├── dados.ts                 # Estado, persistência e exemplos
│   ├── exemplos.ts              # Conversas iniciais demonstrativas
│   ├── regras.ts                # Respostas rápidas e regras do domínio
│   └── tipos.ts                 # Tipos de conversas, mensagens e canais
└── telas/
    ├── Ajustes.tsx              # Integrações e dados de exemplo
    ├── Caixa.tsx                # Lista, pesquisa e filtros
    ├── Conversa.tsx             # Histórico e ações da conversa
    ├── Painel.tsx               # Indicadores e gráficos
    └── Roteiro.tsx              # Orientação e respostas rápidas
```

## Como Executar Localmente

Requer Node.js 20 ou superior.

```bash
git clone <URL_DO_REPOSITORIO>
cd multiatendimento-com-i-a
npm install
```

Copie `.env.example` para `.env.local` para configurar a IA no ambiente de desenvolvimento, ou use a aba Ajustes. A chave configurada no navegador não deve ser compartilhada.

```bash
npm run dev
npm run build
```

`dist/` contém a versão estática. Como é uma aplicação no navegador, não consegue hospedar um webhook público; para receber eventos de canais, configure um backend e encaminhe eventos ao armazenamento/API da aplicação conforme sua implantação.

## Roadmap de Evolução

1. Criar um backend com autenticação, webhook de entrada e armazenamento compartilhado.
2. Adicionar estados separados para rascunho, envio confirmado e falha com identificadores do provedor.
3. Incluir testes unitários para regras de qualificação e transições de status.
4. Adicionar permissões por atendente e trilha de auditoria para transferências.

