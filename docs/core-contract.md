# Contrato do Core (DeltaV Map)

Este documento define a fronteira estrita entre a camada **Core** (`src/core/`, TypeScript puro sem dependencias de React ou DOM), a camada **State** (`src/state/`) e a camada **UI** (`src/ui/`).

Todos os valores numericos, relacoes orbitais, tempos de voo, faixas de excentricidade, marcadores de aerobraking e deslocamento de Eeloo no Outer Planets Mod (OPM) derivam diretamente de `docs/map.png` (KSP 1.1.3 + OPM 1.8.1 Lights-out theme).

---

## 1. Principios de Arquitetura

1. **Pureza e determinismo**: todas as funcoes do Core sao puras e sincronas. Mesma entrada produz exatamente a mesma saida, facilitando testes em Vitest e memoizacao na UI.
2. **Erros explicitos via `Result`**: o Core nunca lanca excecoes para fluxos de negocio invalidos (ex: corpo OPM desativado). Sempre retorna `Result<T, CoreError>`.
3. **Pronto para 144FPS**: o Core devolve listas ordenadas de `edgeIds` e `nodeIds` do trajeto calculado (separadas por fase `outbound` e `return`). A UI usa esses IDs para animar propriedades compostas na GPU (`transform`, `opacity`, `stroke-dashoffset`) sem reexecutar calculos do Core durante frames de animacao.

---

## 2. Modelos de Dados

### 2.1 Identificadores de Corpos Celestes

```ts
export type StockBodyId =
  | 'kerbol'
  | 'moho'
  | 'eve'
  | 'gilly'
  | 'kerbin'
  | 'keostationary'
  | 'mun'
  | 'minmus'
  | 'duna'
  | 'ike'
  | 'dres'
  | 'jool'
  | 'laythe'
  | 'vall'
  | 'tylo'
  | 'bop'
  | 'pol'
  | 'eeloo';

export type OpmBodyId =
  | 'sarnus'
  | 'hale'
  | 'ovok'
  | 'slate'
  | 'tekto'
  | 'urlum'
  | 'polta'
  | 'priax'
  | 'wal'
  | 'tal'
  | 'neidon'
  | 'thatmo'
  | 'nissee'
  | 'plock';

export type BodyId = StockBodyId | OpmBodyId;
```

Nota sobre **Eeloo + OPM**:
- Com `includeOpm: false`, `eeloo` e filho de `kerbol` (valores Stock de `docs/map.png`).
- Com `includeOpm: true`, `eeloo` e realocado como lua de `sarnus` (valores OPM de `docs/map.png`), mantendo o mesmo `BodyId` (`'eeloo'`) e atualizando `parentId` e arestas do grafo.

### 2.2 Metadados de Corpo Celeste

```ts
export type BodyKind = 'star' | 'planet' | 'gas_giant' | 'moon' | 'orbit_station';

export interface TransferWindowInfo {
  readonly fromKerbinWindowDeg: number;
  readonly fromKerbinEjectionDeg: number;
  readonly toKerbinWindowDeg: number;
  readonly toKerbinEjectionDeg: number;
}

export interface CelestialBody {
  readonly id: BodyId;
  readonly name: string;
  readonly kind: BodyKind;
  readonly parentId: BodyId | null;
  readonly opmOnly: boolean;
  readonly hasAtmosphere: boolean;
  readonly canLand: boolean;
  readonly jetEnginePossible: boolean;
  readonly lowOrbitAltitudeKm: number;
  readonly accentColor: string;
  readonly transferWindow?: TransferWindowInfo;
}
```

Regras de `canLand`:
- `false` para `kerbol`, `jool`, `sarnus`, `urlum`, `neidon` e `keostationary`.
- `true` para todos os demais corpos solidos.

### 2.3 Grafo Orbital (Estilo Metro)

O grafo representa exatamente as estacoes e conexoes de `docs/map.png`.

```ts
export type OrbitLayer =
  | 'surface'
  | 'low_orbit'
  | 'elliptical_soi'
  | 'intercept';

export type GraphNodeId = `${BodyId}:${OrbitLayer}`;

export interface GraphNode {
  readonly id: GraphNodeId;
  readonly bodyId: BodyId;
  readonly layer: OrbitLayer;
  readonly altitudeLabel?: string;
}

export type AerobrakingDirection = 'none' | 'to_target' | 'to_source';

export interface GraphEdge {
  readonly id: string;
  readonly from: GraphNodeId;
  readonly to: GraphNodeId;
  readonly bodyId: BodyId;
  /** Delta-v nominal da aresta em m/s (sem plane change) */
  readonly dvMin: number;
  /** Delta-v maximo da aresta em m/s quando ha faixa por excentricidade (ex: Plock 1900-2700) */
  readonly dvMax?: number;
  /** Delta-v adicional de inclinacao maxima (Maximum Plane Change) em m/s */
  readonly maxPlaneChangeDv?: number;
  /** Direcao em que a atmosfera permite economizar 100% do Delta-v desta aresta */
  readonly aerobrakingDirection: AerobrakingDirection;
  /** Classificacao da queima para regra de aerobraking ('landing' vs 'capture') */
  readonly burnRole: 'ascent_descent' | 'capture_escape' | 'transfer';
  /** Tempo medio de voo exibido na legenda do mapa (ex: '300 days', '2y 54d') */
  readonly flightTimeLabel?: string;
  /** Grupo visual da linha no mapa de metro (usado pela UI para cor e trilha) */
  readonly lineGroup: string;
}

export interface OrbitalGraph {
  readonly includeOpm: boolean;
  readonly bodies: readonly CelestialBody[];
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
}
```

### 2.4 Opcoes de Aerobraking

```ts
export type AerobrakingMode = 'off' | 'landing' | 'capture';

export interface AerobrakingOptionInfo {
  readonly mode: AerobrakingMode;
  readonly labelPtBr: string;
  readonly shortDescriptionPtBr: string;
}

export type GlossaryCategory = 'planner_options' | 'map_symbols' | 'comms';

export type GlossaryIconId =
  | 'aerobraking'
  | 'aerobraking_landing'
  | 'aerobraking_capture'
  | 'plane_change'
  | 'intercept'
  | 'elliptical_soi'
  | 'low_orbit'
  | 'jet_engine'
  | 'launch'
  | 'landing'
  | 'return'
  | 'relay_antenna';

export interface GlossarySubItem {
  readonly id: string;
  readonly titlePtBr: string;
  readonly descriptionPtBr: string;
  readonly iconId: GlossaryIconId;
}

export interface GlossaryEntry {
  readonly id: string;
  readonly category: GlossaryCategory;
  readonly titlePtBr: string;
  readonly descriptionPtBr: string;
  readonly iconId: GlossaryIconId;
  readonly subItems?: readonly GlossarySubItem[];
}

export interface GlossarySection {
  readonly category: GlossaryCategory;
  readonly titlePtBr: string;
  readonly entries: readonly GlossaryEntry[];
}
```

Definicoes canonicas expostas pelo Core:
- `off` (**Desligado**): usa apenas propulsao dos motores em todas as etapas; nao desconta Delta-v pela atmosfera.
- `landing` (**Pouso**): usa a atmosfera para frear durante a descida e pouso em corpos atmosfericos (ex: Kerbin, Eve, Duna, Laythe, Tekto), economizando o Delta-v de pouso.
- `capture` (**+ Captura**): alem do pouso, usa aerocaptura na atmosfera para entrar em orbita ao chegar de outro corpo, economizando tambem o Delta-v de captura orbital.

### 2.5 Requisicao e Plano de Missao

```ts
export interface MissionRequest {
  readonly originBodyId: BodyId;
  readonly destinationBodyId: BodyId;
  /** Se true, parte da superficie da origem (quando canLand = true); se false, parte de low_orbit */
  readonly includeLaunch: boolean;
  /** Se true, pousa na superficie do destino (quando canLand = true); se false, para em low_orbit */
  readonly includeLanding: boolean;
  /** Se true, calcula a viagem de volta do destino ate a origem (respeitando aerobraking na volta) */
  readonly includeReturn: boolean;
  readonly aerobraking: AerobrakingMode;
  readonly includeOpm: boolean;
}

export type MissionPhase = 'outbound' | 'return';

export type StepKind = 'launch' | 'transfer' | 'capture' | 'landing';

export interface MissionStep {
  readonly id: string;
  readonly phase: MissionPhase;
  readonly kind: StepKind;
  readonly fromNode: GraphNodeId;
  readonly toNode: GraphNodeId;
  readonly edgeId: string;
  /** Delta-v efetivamente gasto (apos aerobraking), caso otimo, em m/s */
  readonly dvMin: number;
  /** Delta-v efetivamente gasto incluindo excentricidade e plane change maximo, em m/s */
  readonly dvMax: number;
  /** Parcela de plane change maximo desta etapa, em m/s */
  readonly planeChangeDv: number;
  /** Delta-v economizado por aerobraking nesta etapa, em m/s */
  readonly aerobrakingSavedDv: number;
  readonly aerobrakingApplied: 'none' | 'landing' | 'capture';
  readonly flightTimeLabel?: string;
  readonly labelPtBr: string;
}

export interface PhaseSummary {
  readonly dvMin: number;
  readonly dvMax: number;
  readonly planeChangeDv: number;
  readonly aerobrakingSavedDv: number;
}

export type MissionWarningCode =
  | 'LANDING_NOT_POSSIBLE_AT_DESTINATION'
  | 'LAUNCH_NOT_POSSIBLE_AT_ORIGIN'
  | 'LANDING_NOT_POSSIBLE_AT_ORIGIN_ON_RETURN'
  | 'EELOO_RELOCATED_TO_SARNUS';

export interface MissionWarning {
  readonly code: MissionWarningCode;
  readonly messagePtBr: string;
}

export interface MissionPlan {
  readonly request: MissionRequest;
  readonly steps: readonly MissionStep[];
  readonly outboundSummary: PhaseSummary;
  readonly returnSummary: PhaseSummary | null;
  readonly totalDvMin: number;
  readonly totalDvMax: number;
  readonly totalPlaneChangeDv: number;
  readonly totalAerobrakingSavedDv: number;
  /** IDs ordenados para highlight e animacao de fluxo no mapa SVG */
  readonly outboundEdgeIds: readonly string[];
  readonly returnEdgeIds: readonly string[];
  readonly highlightedNodeIds: readonly GraphNodeId[];
  readonly warnings: readonly MissionWarning[];
}
```

---

## 3. Erros Tratados

```ts
export type CoreErrorCode =
  | 'INVALID_BODY_ID'
  | 'OPM_BODY_DISABLED'
  | 'SAME_ORIGIN_AND_DESTINATION'
  | 'ROUTE_UNREACHABLE'
  | 'INVALID_QUERY_PARAM';

export interface CoreError {
  readonly code: CoreErrorCode;
  readonly messagePtBr: string;
  readonly details?: Readonly<Record<string, string>>;
}

export type Result<T, E = CoreError> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };
```

Casos de erro e de borda:
- `INVALID_BODY_ID`: `originBodyId` ou `destinationBodyId` nao existe no catalogo.
- `OPM_BODY_DISABLED`: origem ou destino e corpo exclusivo de OPM enquanto `includeOpm` e `false`.
- `SAME_ORIGIN_AND_DESTINATION`: origem igual ao destino. Excecao controlada: se o usuario selecionou o mesmo corpo e `includeLaunch: true` e `includeLanding: false`, trata-se de subida da superficie para orbita baixa (permitido, nao gera erro); caso contrario retorna `SAME_ORIGIN_AND_DESTINATION`.
- Gigantes gasosos (`jool`, `sarnus`, `urlum`, `neidon`), `kerbol` e `keostationary`: se `includeLaunch` ou `includeLanding` estiver ativo nesses corpos, o Core nao falha; ignora a etapa de superficie, inicia/termina em `low_orbit` e emite `MissionWarning`.
- Retorno (`includeReturn: true`): inverte o caminho. Se o destino teve pouso (`includeLanding: true` e `canLand`), a volta inclui a decolagem da superficie do destino. Se a origem teve lancamento (`includeLaunch: true` e `canLand`), a volta inclui o pouso na origem (que pode ser zerado por aerobraking caso a origem tenha atmosfera e `aerobraking !== 'off'`).

---

## 4. Fachada Publica do Core (`src/core/index.ts`)

| Funcao | Assinatura | Responsabilidade |
| --- | --- | --- |
| `listBodies` | `(opts: { includeOpm: boolean }) => readonly CelestialBody[]` | Lista corpos disponiveis em ordem hierarquica do sistema solar. |
| `getBody` | `(id: BodyId, opts: { includeOpm: boolean }) => Result<CelestialBody>` | Busca um corpo especifico validando modo OPM. |
| `getGraphSnapshot` | `(opts: { includeOpm: boolean }) => OrbitalGraph` | Retorna nos e arestas ativos (ja com Eeloo em Kerbol ou Sarnus) para renderizacao do mapa SVG. |
| `planMission` | `(request: MissionRequest) => Result<MissionPlan>` | Resolve menor caminho na arvore orbital, aplica regras de lancamento, pouso, retorno, aerobraking, plane change e excentricidade. |
| `getAerobrakingOptions` | `() => readonly AerobrakingOptionInfo[]` | Retorna as 3 opcoes de aerobraking com rotulos e explicacoes breves em pt-BR. |
| `getGlossarySections` | `() => readonly GlossarySection[]` | Retorna as secoes do guia de simbolos do mapa, opcoes da calculadora e antenas em pt-BR. |
| `listGlossaryEntries` | `() => readonly GlossaryEntry[]` | Retorna a lista plana de todas as entradas do guia de simbolos e opcoes. |
| `serializeMissionToQuery` | `(request: MissionRequest) => string` | Serializa a missao em query string compacta para URL compartilhavel. |
| `parseMissionFromQuery` | `(query: string) => Result<Partial<MissionRequest>>` | Faz parse seguro da query string, ignorando campos ausentes e reportando valores invalidos. |

---

## 5. Comunicacao Core <-> State <-> UI e Persistencia

```text
[URL Query Params] <-> [src/state/ (Store + localStorage)] -> [src/core/ (planMission)] -> [src/ui/ (Controls + SVG Map 144FPS)]
```

1. **Persistencia (`src/state/`)**:
   - Chave em `localStorage`: `deltav_map_state_v1` (armazena o ultimo `MissionRequest` valido e preferencias de viewport se desejado).
   - Precedencia no carregamento inicial: **URL query params** > **localStorage** > **Padrao inicial** (`kerbin` -> `mun`, `includeLaunch: true`, `includeLanding: true`, `includeReturn: false`, `aerobraking: 'landing'`, `includeOpm: false`).
   - Parametros de URL: `?from=kerbin&to=duna&launch=1&land=1&ret=0&aero=landing&opm=0`.
2. **Assinatura reativa**:
   - `src/state/` expoe um store fino baseado em `useSyncExternalStore`, recalculando `planMission` apenas quando `MissionRequest` muda.
   - Se o usuario desativar `includeOpm` enquanto um corpo OPM estiver selecionado, o store redefine o corpo afetado para um padrao valido (`kerbin` ou `mun`) para evitar estado quebrado na UI.
3. **Contrato de animacao a 144FPS**:
   - O componente de mapa SVG recebe `OrbitalGraph` (muda apenas quando `includeOpm` alterna) e `MissionPlan` (muda apenas quando a selecao muda).
   - Pan, zoom, pulso de estacoes e fluxo luminoso nas arestas (`outboundEdgeIds` / `returnEdgeIds`) rodam exclusivamente via CSS/WAAPI e `requestAnimationFrame` sobre `transform`, `opacity` e `stroke-dashoffset`, sem tocar no Core durante a animacao.
