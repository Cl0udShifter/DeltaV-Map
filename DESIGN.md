# DESIGN.md - DeltaV Map

Documentacao enxuta do sistema visual da camada Frontend/UI (`src/ui/`), portado da referencia local `docs/ksp-deltav-planner/` e conectado ao dominio `src/core/` e `src/state/`.

## 1. Tokens de Cor

Tema escuro ("deep space") por padrao, com alternancia para tema claro ("mission control") via atributo `data-theme="dark" | "light"` no `<html>`.

| Token CSS | Dark (padrao) | Light | Uso |
| --- | --- | --- | --- |
| `--bg` | `#14111c` | `#f3f2f7` | Fundo raiz da pagina (transparente no `body` para exibir o `Starfield`) |
| `--surface` | `#1c1927` | `#ffffff` | Cards, paineis, dropdowns e modais |
| `--ink` | `#ece9f4` | `#1b1826` | Texto principal |
| `--ink-soft` | `#a6a1b8` | `#57536a` | Rotulos, descricoes e icones secundarios |
| `--line` | `#2f2a40` | `#d8d5e3` | Bordas e divisores |
| `--tint` | `rgb(236 233 244 / 0.05)` | `rgb(27 24 38 / 0.05)` | Hover sutil e fundo de pills numericas |
| `--thrust` | `#8fd14f` | `#3b7a14` | Acento principal (botoes ativos, selecao, CTA de mapa) |
| `--thrust-ink` | `#102004` | `#ffffff` | Texto sobre `--thrust` |
| `--thrust-text` | `#a5dd72` | `#376f13` | Texto/icones em acento sobre `--surface` |
| `--thrust-surface` | `color-mix(in oklab, var(--thrust) 9%, var(--surface))` | idem | Card selecionado na lista de etapas |
| `--return-accent` | `#f59e0b` | `#b45309` | Acento da fase de retorno (`return`) |
| `--warn` | `#f59e0b` | `#b45309` | Avisos de missao (`MissionWarning`) |
| `--danger` | `#f87171` | `#dc2626` | Erros explicitos do Core (`CoreError`) |
| `--map-ink` | `#f1f0f5` | `#1b1826` | Rotulos claros do mapa SVG adaptados ao tema |
| `--map-ink-soft` | `#b3b3b3` | `#57536a` | Rotulos secundarios do mapa SVG |
| `--star-white` / `--star-cool` / `--star-warm` | `#e3e6f7` / `#a8bcff` / `#ffd3a1` | `#1b1826` / `#3a44c0` / `#9a5119` | Estrelas do `Starfield` |
| `--stars-opacity` | `0.45` | `0.30` | Opacidade das camadas estelares |

## 2. Tipografia

- **UI e titulos**: `Exo 2 Variable` (`@fontsource-variable/exo-2`, fallback `ui-sans-serif, system-ui, sans-serif`).
- **Valores de Delta-v, angulos e altitudes**: `JetBrains Mono Variable` (`@fontsource-variable/jetbrains-mono`, fallback `ui-monospace, monospace`) com `font-variant-numeric: tabular-nums` via utilitario `.font-digits`.

## 3. Layout Responsivo

- **Cabecalho (`Header`)**: `sticky top-0 z-40 h-14` com fundo translucido (`bg-bg/85 backdrop-blur-md`) e borda inferior.
- **Variaveis de grade**:
  - `--map-width: calc((100dvh - 6rem - 1px) * 4 / 3 + 3.5rem)`
  - `--shell-width: max(80rem, calc(var(--map-width) + 2rem + 25rem + 3rem))`
- **Desktop (`>= 768px` / `md`)**: grade de duas colunas centradas (`minmax(0, var(--map-width))` + painel de `21rem` em `md` e `25rem` em `lg`). O mapa SVG fica `sticky` a esquerda com barra lateral de botoes flutuantes (tela cheia e notas) no gutter direito de `3.5rem`.
- **Mobile (`< 768px`)**: coluna unica com o painel do planejador, evitando baixar o mapa SVG ate o usuario abrir o botao flutuante inferior direito (`Mapa`), que abre o `MapDialog` em tela cheia com pan/zoom por toque, pinch e barra horizontal de etapas.

## 4. Animacoes GPU (144FPS) e Acessibilidade

Todas as animacoes operam apenas sobre propriedades compostas (`transform`, `opacity`, `stroke-dashoffset`), sem recalcular o Core durante frames:

- **Troca de tema**: View Transition API (`::view-transition-old/new(root)`, `180ms`) com desativacao temporaria de transicoes CSS (`data-theme-switching`) para evitar flicker.
- **Micro-interacoes**:
  - `animate-pop` (`380ms`): icone do `ThemeToggle`.
  - `animate-rise` (`420ms`): entrada de modais `<dialog>` e botao flutuante de mapa.
  - `animate-fade-in` (`300ms`): dropdown `BodyPicker`, tooltips WCAG 1.4.13 e cards de etapas com stagger de `40ms`.
- **Mapa SVG (`DvMap` e `MapViewer`)**:
  - Elementos fora da rota esmaecem com `opacity: 0.15` (`transition: opacity 200ms ease-out`).
  - Quando uma etapa ou fase especifica e selecionada, o restante da rota suaviza para `opacity: 0.45` e os segmentos selecionados recebem fluxo luminoso via `stroke-dashoffset` (verde para `outbound`, ambar para `return`).
  - Pan e zoom no `MapViewer` usam `transform: translate(...) scale(...)` com `transform-origin: 0 0`.
- **Starfield**: duas camadas de padroes SVG de tamanhos coprimos (`613px` e `419px`); cliques fora de controles criam uma estrela com animacao `star-flare` (`1.6s`).
- **Reducao de movimento**: `@media (prefers-reduced-motion: reduce)` reduz duracoes de animacao/transicao para `1ms` e desativa view transitions e fluxo continuo no mapa.
