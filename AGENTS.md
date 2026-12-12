# DeltaV Map

Web app interativo (pt-BR) para calculo de Delta-v no Kerbal Space Program (Stock + Outer Planets Mod), baseado visual e numericamente em `docs/map.png`.

## Stack
- Runtime e package manager: Bun (`1.4+`)
- Frontend: React 19, TypeScript (strict), Vite 6, Tailwind CSS v4
- Testes e qualidade: Vitest, Biome
- Deploy: GitHub Pages (`.github/workflows/deploy.yml`, `base: '/DeltaV-Map/'`)

## Comandos
- Instalar dependencias: `bun install`
- Dev server: `bun run dev`
- Build de producao: `bun run build`
- Typecheck: `bun run typecheck`
- Lint e formatacao: `bun run lint` (`bun run lint:fix` para corrigir)
- Testes: `bun run test` (`bun run test:watch` para watch)

## Mapa de Pastas
- `src/core/`: dominio puro em TypeScript (sem React/DOM): `data/` (grafo orbital), `graph/` (menor caminho), `planner/` (Delta-v, aerobraking, retorno), `index.ts` (fachada)
- `src/state/`: store reativo fino (`useSyncExternalStore`), persistencia em `localStorage` e sincronia com URL query params
- `src/ui/`: componentes React, mapa vetorial SVG estilo metro e animacoes GPU a 144FPS (`transform`/`opacity`/`stroke-dashoffset`)
- `tests/core/`: testes unitarios do Core em Vitest
- `docs/`: `map.png` (fonte visual/numerica), `core-contract.md` (contratos), `roadmap.md` (backlog pos-MVP)

## Regras
- Nunca importar React, DOM ou APIs de browser dentro de `src/core/`.
- Ler `docs/core-contract.md` antes de alterar tipos, erros ou assinaturas do Core.
- Nao commitar `docs/ksp-deltav-planner/` (apenas referencia local, ignorada no `.gitignore`).
