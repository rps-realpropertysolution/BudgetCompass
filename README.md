# Budget Compass — RPS Budget System

> **O que é:** Ferramenta de **estudo de budget (orçamento) condominial/predial**. A partir dos dados
> do empreendimento, monta a equipe (cargos, escalas, encargos), o orçamento por conta, os laudos
> técnicos obrigatórios, calcula cenários de ocupação, faz o rateio por unidade e gera relatórios —
> tudo com auto-save local e exportação.

---

## 1. Conceito e público

- **Usuário-alvo:** equipe comercial/técnica da RPS que monta a proposta de orçamento de um
  condomínio (seja "do zero"/implantação ou transição de outra administradora).
- **Objetivo:** produzir um **estudo de budget** defensável: custo de pessoal por cargo/escala +
  despesas por conta + laudos técnicos + reajustes (IGPM/IPCA/dissídio) em 3 cenários de ocupação,
  com rateio por fração ideal das unidades e relatório imprimível.

## 2. Stack técnica — **diferente dos outros projetos**

| Camada | Tecnologia |
|---|---|
| Framework | **TanStack Start** (SSR) + **TanStack Router** (file-based) |
| Deploy | **Cloudflare Workers** (`wrangler.jsonc`, `@cloudflare/vite-plugin`) |
| Runtime | **React 19** + Vite 7 + TS |
| UI | shadcn/ui + **Tailwind CSS v4** |
| Estado | **Zustand** (`store/useStore.ts`) com auto-save em `localStorage` |
| Export | ExcelJS, xlsx, jsPDF, html2canvas |
| Validação | Zod |

> Não usa Supabase nem react-router. Não há testes configurados (sem Vitest).

## 3. Estrutura e fluxos

```
src/
  router.tsx + routeTree.gen.ts   → TanStack Router
  routes/
    __root.tsx                    → shell HTML, head/meta, error/404 boundaries
    index.tsx                     → app: Sidebar + header + módulo ativo por aba (state.abaAtiva)
    api/analise-documentos.ts     → rota de servidor (análise de documentos por IA)
  server.ts / start.ts            → entrypoints SSR/Worker
  components/
    Sidebar.tsx                   → navegação entre 7 abas
    modulos/  Empreendimento, Equipes, Budget, Laudos, Dashboard, Rateio, Relatorios
    relatorio/ PrintableReport, RpsLogo
    common/ KpiCard, Inputs
  store/useStore.ts               → TODO o estado + ações + persistência (localStorage 'budget_rps_v1')
  lib/  calculos, constantes, excel, formato, sugestaoEquipe, error-capture, error-page
  types/budget.ts                 → tipos do domínio (Empreendimento, Cargo, BudgetItem, Laudo, …)
```

**Fluxo:** `index.tsx` chama `hydrate()` (carrega do `localStorage`) → usuário navega pelas abas
(`setAbaAtiva`) → cada edição atualiza o store → uma `subscribe` faz **auto-save** em `localStorage`.
É possível salvar múltiplos estudos (`estudosSalvos`), exportar/importar JSON e gerar relatório.

## 4. Estado atual

- ❌ **Não tem login** (era um dos pedidos — **será adicionado**).
- ❌ **Não tem backend** — persistência só em `localStorage` do navegador (some ao limpar o navegador / não compartilha entre máquinas).
- ⚠️ Stack distinta (SSR/Cloudflare/React 19/Tailwind v4) — exige cuidado ao padronizar com os demais.
- ✅ Domínio de cálculo bem isolado em `lib/` e `store` — boa base.

## 5. Melhorias propostas (priorizadas)

**Alta**
1. **Login + persistência no Supabase:** salvar os estudos no banco (não só `localStorage`) para
   compartilhamento entre usuários e histórico. Como é SSR/Worker, a autenticação será adicionada
   seguindo o padrão Supabase, adaptado ao TanStack Router (gate de rota + sessão).
2. **Backup/migração do `localStorage`:** ao introduzir o backend, migrar estudos já salvos localmente.
3. **Testes dos cálculos** (`lib/calculos.ts`, encargos, rateio, reajustes) — é uma ferramenta de
   números; erro aqui vira proposta errada. Hoje **não há testes**.

**Média**
4. Validar entradas numéricas (salário, frações, áreas) com Zod e impedir NaN nos gráficos.
5. Tratar limite de cota do `localStorage` (estudos com muitos documentos/imagens base64).
6. Acessibilidade da Sidebar (a navegação usa handlers de mouse inline; adicionar foco/teclado/aria).

**Baixa**
7. Extrair estilos inline volumosos para classes Tailwind (consistência e tema).
8. Reidratação SSR: garantir que `hydrate()` não cause mismatch (já há guardas `typeof window`).
9. Exportação PDF/Excel com template RPS padronizado entre projetos.

## 6. Como rodar

```bash
bun install        # o projeto usa bun.lock / bunfig.toml
bun run dev        # vite dev (TanStack Start)
bun run build
bun run preview
```

## 7. Autenticação e usuários

O login está sendo adicionado no padrão Supabase (estruturado, sem conectar ainda). Quando houver
backend, `supabase/seed.sql` criará `lucas.fernandes@rpsglobal.com.br` e `bruno.aleixo@rpsglobal.com.br`.
