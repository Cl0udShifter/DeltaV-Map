# DeltaV Map

Aplicacao web interativa em portugues (pt-BR) para planejamento de Delta-v no **Kerbal Space Program** (sistema Kerbol Stock + **Outer Planets Mod**), com mapa vetorial estilo metro, destaque animado de rotas e calculo completo de etapas orbitais.

**Acesse online:** https://cl0udshifter.github.io/DeltaV-Map/

## Recursos

- **Calculadora orbital completa**: calcula decolagem, transferencia, mudanca maxima de inclinacao, captura, pouso e retorno entre qualquer par de corpos celestes.
- **Aerobraking configuravel**: modos *Desligado*, *Pouso* e *+ Captura*, exibindo a economia exata de Delta-v em cada etapa e no total da missao.
- **Outer Planets Mod (OPM)**: alternancia em tempo real incluindo Sarnus, Urlum, Neidon, Plock e suas luas, com realocacao automatica de Eeloo para a orbita de Sarnus.
- **Mapa SVG interativo**: destaque de fases (*Ida* e *Volta*) e foco individual por etapa, com visualizador em tela cheia (zoom, pan, pinch e teclado).
- **Janelas de transferencia**: angulos de fase e ejecao para transferencias interplanetarias a partir de Kerbin e retorno.
- **URL compartilhavel e persistencia**: sincroniza a missao nos parametros da URL (`?from=...&to=...`) e salva a ultima configuracao no `localStorage`.
- **Tema escuro e claro**: alternancia suave com suporte a `prefers-reduced-motion`.

## Stack

- **Runtime e gerenciador de pacotes**: Bun (`1.4+`)
- **Frontend**: React 19, TypeScript (strict), Vite 6, Tailwind CSS v4
- **Qualidade e testes**: Vitest, Biome
- **Deploy**: GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`)

## Estrutura do Projeto

- `src/core/`: dominio puro em TypeScript (catalogo de corpos, grafo orbital, menor caminho, calculo de missao, aerobraking e serializacao de query string)
- `src/state/`: store reativo (`useSyncExternalStore`), persistencia em `localStorage` e sincronizacao com URL
- `src/ui/`: componentes React, mapa SVG interativo, starfield e tema
- `public/`: mapas SVG (`public/maps/`) e icones de planetas (`public/planets/`)
- `tests/core/`: testes unitarios do Core em Vitest
- `docs/`: contratos tecnicos (`core-contract.md`), referencia numerica (`map.png`) e roadmap (`roadmap.md`)

## Desenvolvimento Local

```bash
bun install
bun run dev
```

Comandos disponiveis:

- `bun run dev`: inicia o servidor de desenvolvimento Vite
- `bun run typecheck`: executa verificacao estrita de tipos (`tsc --noEmit`)
- `bun run lint`: verifica lint e formatacao com Biome (`bun run lint:fix` para corrigir)
- `bun run test`: executa a suite de testes unitarios com Vitest
- `bun run build`: valida tipos e gera o bundle de producao em `dist/`

## Creditos

- Valores e mapa visual derivados do [KSP Cheat Sheets](https://github.com/Kowgan/ksp_cheat_sheets) por Kowgan (licenca [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode)), com design de `/u/swashlebucky`, valores no vacuo por `/u/CuriousMetaphor` e conceito original de metro por `/u/JellyCubes`.
- Dados e icones do [Outer Planets Mod](https://github.com/Poodmund/Outer-Planets-Mod).
- Interface inspirada em [KSP Delta-V Planner](https://github.com/loicviennois/ksp-deltav-planner).
