# Upgrade Visual — Padrão Executivo RPS

Aplicar a mesma linguagem dos projetos **RPS Financial Command**, **RPS Audit Suite** e **Executive Compass**, mantendo 100% da estrutura, módulos, store, lógica e fluxos atuais. Mudança apenas em CSS, layout shell e componentes de apresentação.

## Princípios visuais (do brandbook RPS)

- Paleta: Navy `#201e5a`, Blue `#0077b6`, Cyan `#02b4d7`, Sky `#97d8e8`, Ice `#ccebf3`, Light `#eaf6fb`, Accent dourado `#e4a82c`.
- Gradiente "Board": `linear-gradient(135deg, #0d1550 0%, #0a5a8a 55%, #02b4d7 100%)` para headers e capas.
- Vidro: `--gradient-panel` (branco translúcido) + `backdrop-filter: blur(18px)`.
- Sombras: `--shadow-executive` (profundidade do header) e `--shadow-kpi` (cartões KPI).
- Grade sutil: `.executive-grid` no fundo (pontos/linhas em 6% opacidade) para sensação de "board".
- Tipografia: Montserrat 400/500/600/700/800, `tracking-[0.22em]` em rótulos uppercase.
- Animação: `float-in` (fade + translateY) nas trocas de aba.

## Mudanças

### 1. `src/styles.css`
- Adicionar tokens: `--gradient-board`, `--gradient-panel`, `--shadow-executive`, `--shadow-kpi`, `--color-rps-gold (#e4a82c)`.
- Adicionar utilitários: `.executive-grid`, `.glass-panel`, `.bg-board-gradient`, `.shadow-executive`, `.shadow-kpi`, `.float-in` (keyframes).
- Manter todos os tokens existentes e regras de print intactos.

### 2. `src/components/Sidebar.tsx`
- Substituir `style={{background:'#201e5a'}}` por gradiente board vertical (`#0d1550 → #201e5a → #0a5a8a`), borda direita em cyan a 15%.
- Logo dentro de bloco com leve glow (`box-shadow` cyan 25%).
- Itens: ícones Lucide (Building2, Users, Wallet, ClipboardList, BarChart3, Calculator, FileText) substituindo os emojis, mantendo `abaAtiva` e ordem.
- Indicador ativo: barra cyan à esquerda (4px), background `linear-gradient(90deg, rgba(2,180,215,.25), transparent)`, label em `#ccebf3`.
- Bloco inferior: nome do empreendimento atual + versão, em card translúcido.

### 3. `src/routes/index.tsx` (AppShell)
- Adicionar header executivo fixo no topo do `<main>`:
  - Fundo `bg-board-gradient` + `shadow-executive`.
  - Eyebrow: "RPS GLOBAL • BUDGET SYSTEM" (uppercase, tracking, accent dourado).
  - Título: nome do empreendimento atual (do store).
  - Badge à direita: cenário ativo + data do estudo.
- Container principal: fundo `executive-grid` + `light`, animação `float-in` ao trocar `abaAtiva`.

### 4. `src/components/common/KpiCard.tsx`
- Card com gradiente sutil ice→white, borda superior 4px no accent recebido, `shadow-kpi`, ícone opcional (prop) à direita em círculo translúcido.
- Label em uppercase tracking; valor em Montserrat 700 navy; hint em muted com seta de tendência opcional.

### 5. Módulos (apenas wrappers de apresentação)
Cada módulo (`Empreendimento`, `Equipes`, `Budget`, `Laudos`, `Dashboard`, `Rateio`, `Relatórios`):
- Substituir containers brancos por `.glass-panel` com `rounded-2xl` e `border-white/40`.
- `SectionHeader` padronizado: ícone Lucide + título navy + descrição muted + ação à direita.
- Tabelas: header navy/95 com texto ice, linhas zebradas com hover cyan/5, bordas ice.
- Inputs (`Inputs.tsx`): foco com ring cyan + sombra cyan/20, altura 36px, border ice.
- Botões primários: gradiente cyan→blue, sombra kpi, hover lift 1px.
- Badges de status: cores semânticas (success/warning/destructive) já no design system.

### 6. `src/components/relatorio/PrintableReport.tsx`
- Capa: gradiente board full bleed, logo grande centralizado, eyebrow dourado, título do empreendimento, rodapé com data e cenário.
- Páginas 2–7: header fino navy com logo pequeno + número da página "0X / 07"; corpo mantém estrutura/dados atuais; cartões KPI com `shadow-kpi`; rodapé com linha cyan.
- Sem alteração nos dados/cálculos exibidos. Regras `@media print` continuam válidas.

### 7. Dependências
- Nenhuma nova. `lucide-react` já está no projeto.

## Validação
- Build limpo.
- Smoke: navegar pelas 7 abas (animação float-in), checar header executivo, sidebar com ícones Lucide e indicador ativo, KPIs no Dashboard com sombra, Relatório → "Imprimir" → preview das 7 páginas A4.
- Verificar que store, cálculos, persistência (`budget_rps_v1` / `budget_rps_estudos_v1`), export Excel/JSON e print continuam funcionando idênticos.

## Fora de escopo
- Lógica de negócio, store, tipos, constantes, fórmulas, persistência, export.
- Estrutura de rotas e nomes de componentes.
