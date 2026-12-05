> **Aplicação online:** [https://mvneves-dev.github.io/sdr-de-i-a-prospeccao-ativa/](https://mvneves-dev.github.io/sdr-de-i-a-prospeccao-ativa/)

﻿# Prospecção Ativa

[![React](https://img.shields.io/badge/React-18.3-149eca?logo=react)](https://react.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?logo=typescript)](https://www.typescriptlang.org/) [![Vite](https://img.shields.io/badge/Vite-5.4-646cff?logo=vite)](https://vite.dev/) [![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-CDN-06b6d4?logo=tailwindcss)](https://tailwindcss.com/)

Aplicação local-first para organizar prospecção ativa por segmentos. Importa empresas de CSV ou da última execução de um Actor Apify, sugere ofertas a partir de regras e prepara mensagens revisáveis. O contato é manual pelo WhatsApp; não há agente autônomo nem envio automático.

## O Problema & A Solução

Na prospecção, listas de empresas costumam chegar com dados inconsistentes, duplicatas e pouco contexto, enquanto abordagens genéricas são difíceis de priorizar. O sistema valida telefones, deduplica a base, registra origem e informações públicas disponíveis, agrupa contatos por status e segmento e monta uma mensagem usando a oferta cadastrada para aquele ramo. A pessoa revisa cada texto e realiza o envio manualmente.

## Arquitetura & Decisões Técnicas

- **Local-first:** empresas, contatos, ofertas e configurações ficam em coleções no `localStorage`, com prefixo próprio e sincronização reativa entre abas via `StorageEvent`.
- **Domínio separado da interface:** importação/deduplicação em `src/lib/csv.ts`, regras de oferta e mensagem em `src/lib/mensagem.ts`, operações em `src/lib/acoes.ts` e telas em `src/telas`.
- **Tipos explícitos em TypeScript:** entidades e estados do funil são descritos em `src/lib/tipos.ts`.
- **Adaptador Apify configurável:** `src/nucleo.ts` encapsula chamadas reais à API v2. Token, URL base e Actor ID são configuráveis em Ajustes, com fallback de ambiente e teste de token.
- **Importação revisável:** resultados da última execução do Actor são convertidos ao mesmo fluxo CSV, passam por validação/deduplicação e só entram após ação explícita de importar. A importação cria rascunhos na fila, sem enviar mensagens.
- **Sem IA de geração:** embora o nome legado da pasta mencione IA, o código atual usa regras determinísticas e templates editáveis; não chama um modelo de linguagem.

```mermaid
flowchart LR
  U[Prospecção / equipe] --> UI[Telas React]
  UI --> DOM[Domínio em src/lib]
  DOM --> LS[(localStorage)]
  LS --> SE[StorageEvent entre abas]
  CSV[CSV exportado] --> IMP[Prévia, validação e deduplicação]
  APIFY[API Apify v2: última execução do Actor] --> IMP
  IMP --> DOM
  UI --> MSG[Mensagem editável por segmento]
  MSG --> WA[WhatsApp aberto manualmente]
```

## Funcionalidades & Fluxos Principais

- **Hoje (`Hoje.tsx`):** fila por segmento, limite diário, primeira abordagem e follow-ups vencidos; mensagens podem ser editadas antes de abrir o WhatsApp.
- **Funil (`Funil.tsx`):** acompanhamento dos status de contato e progressão de leads.
- **Empresas (`Empresas.tsx`):** busca, filtros, dados de origem e opção de marcar quem não deseja contato.
- **Importar (`Importar.tsx`):** CSV com cabeçalhos comuns de exportações do Google Maps, leitura e prévia, rejeição de telefones inválidos e duplicatas. Pode consultar a última execução do Actor Apify configurado e revisar os resultados antes de importar.
- **Ofertas (`Ofertas.tsx`):** cadastro de público/segmentos, dor e resultado; o sistema escolhe a oferta com correspondência de categoria.
- **Ajustes (`Ajustes.tsx`):** assinatura, cidade, tom, limite e intervalo de follow-up; configuração e teste de token/base URL Apify.
- **Ajuda (`Ajuda.tsx`):** limites operacionais, práticas de contato e explicação do fluxo manual.

## Stack Tecnológica

| Tecnologia | Papel | Justificativa |
|---|---|---|
| React 18 | Interface e estado das telas | Composição dos fluxos de prospecção |
| TypeScript 5.6 | Tipos de entidades e estados | Explicita contratos de empresa, contato, oferta e configuração |
| Vite 5 | Servidor de desenvolvimento e build | Execução local e bundle de produção |
| Tailwind CSS via CDN | Estilização utilitária | Camada de estilo usada pelas telas atuais |
| date-fns | Datas do follow-up | Cálculo e apresentação de prazos |
| Recharts | Visualização de funil | Dependência usada pela camada de relatórios do produto |
| React Router, Lucide, clsx, tailwind-merge | Navegação, ícones e utilitários | Dependências presentes no `package.json`; navegação principal usa estado local |
| Web APIs (`localStorage`, `StorageEvent`, `fetch`, `FileReader`) | Persistência, integração e arquivos | Dados locais, chamadas Apify e leitura de CSV |

## Estrutura do Projeto

```text
src/
├── App.tsx                    # Abas da aplicação e composição das telas
├── main.tsx                   # Ponto de entrada React
├── nucleo.ts                  # Persistência local e adaptador HTTP Apify
├── vite-env.d.ts              # Tipos de variáveis Vite
├── components/
│   ├── CartaoFunil.tsx        # Cartões de status do funil
│   ├── CartaoMensagem.tsx     # Prévia/editoração de abordagem
│   ├── Confirmar.tsx          # Confirmação de ações destrutivas
│   └── ui.tsx                 # Elementos visuais compartilhados
├── lib/
│   ├── acoes.ts               # Cadastro e ações de domínio
│   ├── colecoes.ts            # Coleções locais tipadas
│   ├── csv.ts                 # Análise, validação e deduplicação CSV
│   ├── dados.ts               # Hook de estado e carregamento local
│   ├── exemplos.ts            # Dados demonstrativos
│   ├── mensagem.ts            # Seleção de oferta e templates de mensagem
│   ├── tipos.ts               # Entidades e status do funil
│   └── util.ts                # Datas, telefones e normalização
└── telas/
    ├── Ajuda.tsx              # Ajuda e limites do fluxo
    ├── Ajustes.tsx            # Preferências e integração Apify
    ├── Empresas.tsx           # Base de empresas
    ├── Funil.tsx              # Status comerciais
    ├── Hoje.tsx               # Fila de abordagem e follow-up
    ├── Importar.tsx           # CSV/Apify com prévia
    ├── Mais.tsx               # Navegação para ofertas e ajustes
    └── Ofertas.tsx            # Catálogo de ofertas
```

## Como Executar Localmente

```bash
git clone <URL_DO_REPOSITORIO>
cd sdr-de-i-a-prospeccao-ativa
npm install
npm run dev
```

Sem Apify, importe CSV normalmente. Para habilitar a integração, configure token e URL base em Mais → Ajustes. Também pode copiar `.env.example` para `.env.local` e definir `VITE_APIFY_API_TOKEN` e `VITE_APIFY_BASE_URL`; no campo Actor ID, informe o identificador do Actor que já executou uma busca. A tela Importar consulta a última execução concluída e permite validar os resultados antes de importar.

```bash
npm run build
```

A API consultada é `GET /acts/{actorId}/runs/last/dataset/items?clean=true&format=json`, com token Bearer. O teste consulta `GET /users/me`. O provedor e o navegador precisam permitir CORS. Variáveis `VITE_*` e tokens em `localStorage` ficam expostos ao usuário do frontend; use um proxy autenticado em produção. Nenhuma chamada envia mensagem para empresas automaticamente.

## Roadmap de Evolução

1. Adicionar importação/exportação de backup local versionado com validação do esquema.
2. Criar adaptador de servidor para Apify que proteja o token, execute Actors com entrada parametrizada e registre execuções.
3. Acrescentar trilha de auditoria para alterações de mensagens, oferta e status dos contatos.
4. Criar testes unitários para deduplicação CSV, escolha de oferta e transições do funil.
