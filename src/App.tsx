import { type CoreError, parseMissionFromQuery } from '@core/index';
import { createMissionStore } from '@state/index';
import {
  BodyPicker,
  CoreErrorCard,
  DvMap,
  Header,
  MapDialog,
  MapErrorBoundary,
  type MapFocusSelection,
  MapLoadingFallback,
  NotesDialog,
  OuterPlanetsToggle,
  PlannerReference,
  Starfield,
  StepList,
  TransferWindowCard,
  TripOptions,
  computeMapHighlight,
  floatingBar,
  floatingIconButton,
  mapButton,
  useMediaQuery,
} from '@ui/index';
import {
  AlertTriangle,
  ArrowUpDown,
  Calculator,
  MapIcon,
  Maximize2,
  RotateCcw,
  Telescope,
  X,
} from 'lucide-react';
import {
  Suspense,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';

const missionStore = createMissionStore();

function readInitialQueryError(): CoreError | null {
  if (typeof window === 'undefined' || !window.location.search) {
    return null;
  }
  const parsed = parseMissionFromQuery(window.location.search);
  return parsed.ok ? null : parsed.error;
}

export function App() {
  const snapshot = useSyncExternalStore(
    missionStore.subscribe,
    missionStore.getSnapshot,
    missionStore.getSnapshot,
  );
  const { request, bodies, graph, planResult } = snapshot;

  const [selected, setSelected] = useState<MapFocusSelection>('total');
  const [mapOpen, setMapOpen] = useState(false);
  const [mapOpened, setMapOpened] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [queryError, setQueryError] = useState<CoreError | null>(
    readInitialQueryError,
  );
  const showDesktopMap = useMediaQuery('(min-width: 48rem)');

  useEffect(() => {
    void request;
    setSelected('total');
  }, [request]);

  const originBody = useMemo(
    () => bodies.find((body) => body.id === request.originBodyId) ?? null,
    [bodies, request.originBodyId],
  );
  const destinationBody = useMemo(
    () =>
      request.destinationBodyId === null
        ? null
        : (bodies.find((body) => body.id === request.destinationBodyId) ??
          null),
    [bodies, request.destinationBodyId],
  );

  const plan = planResult?.ok ? planResult.value : null;

  const highlight = useMemo(
    () => computeMapHighlight(graph, plan, selected),
    [graph, plan, selected],
  );

  function openMap() {
    setMapOpened(true);
    setMapOpen(true);
  }

  return (
    <>
      <Starfield />
      <Header onReset={missionStore.reset} />

      <main className="mx-auto max-w-(--shell-width) px-4 pt-6 pb-24 md:py-5 lg:px-6">
        <div className="grid gap-6 md:grid-cols-[minmax(0,var(--map-width))_21rem] md:justify-center lg:grid-cols-[minmax(0,var(--map-width))_25rem] lg:gap-8">
          <div className="hidden md:block">
            {showDesktopMap && (
              <div className="sticky top-[calc(3.5rem+1px+1.25rem)] pr-14">
                <MapErrorBoundary resetKey={graph.includeOpm}>
                  <Suspense fallback={<MapLoadingFallback />}>
                    <DvMap
                      includeOpm={graph.includeOpm}
                      highlight={highlight}
                    />
                  </Suspense>
                </MapErrorBoundary>

                <div className="absolute top-0 right-0 flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={openMap}
                    aria-label="Abrir mapa em tela cheia"
                    title="Tela cheia"
                    className={floatingIconButton}
                  >
                    <Maximize2 aria-hidden className="size-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotesOpen(true)}
                    aria-label="Como ler os números"
                    title="Como ler os números"
                    className={floatingIconButton}
                  >
                    <Calculator aria-hidden className="size-5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <section aria-labelledby="planner-title" className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h1
                id="planner-title"
                className="text-2xl font-bold tracking-tight"
              >
                Calculadora de Delta-v
              </h1>
              <button
                type="button"
                onClick={missionStore.reset}
                aria-label="Resetar rota"
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink-soft transition hover:border-thrust hover:text-ink active:scale-95"
              >
                <RotateCcw aria-hidden className="size-4" />
                Resetar
              </button>
            </div>

            <div className="relative z-20 rounded-xl border border-line bg-surface p-1.5">
              <BodyPicker
                label="Origem"
                placeholder="Selecionar..."
                bodies={bodies}
                value={originBody}
                onChange={missionStore.setOrigin}
              />
              <div aria-hidden className="mx-2.5 border-t border-line" />
              <BodyPicker
                label="Destino"
                placeholder="Selecionar..."
                bodies={bodies}
                value={destinationBody}
                onChange={missionStore.setDestination}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute top-13 bottom-13 left-[2.0625rem] border-l-2 border-dotted border-ink-soft"
              />
              <button
                type="button"
                onClick={missionStore.swapBodies}
                disabled={destinationBody === null}
                aria-label="Inverter origem e destino"
                title="Inverter rota"
                className="absolute top-1/2 right-4 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-thrust hover:text-ink active:scale-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:text-ink-soft"
              >
                <ArrowUpDown aria-hidden className="size-4" />
              </button>
            </div>

            <div className="relative">
              <OuterPlanetsToggle
                checked={request.includeOpm}
                onChange={missionStore.setIncludeOpm}
                className="absolute top-0 right-0"
              />
              <TripOptions
                request={request}
                origin={originBody}
                destination={destinationBody}
                onIncludeLaunchChange={missionStore.setIncludeLaunch}
                onIncludeLandingChange={missionStore.setIncludeLanding}
                onIncludeReturnChange={missionStore.setIncludeReturn}
                onAerobrakingChange={missionStore.setAerobraking}
              />
            </div>

            {queryError && (
              <div
                role="alert"
                className="flex items-start justify-between gap-2 rounded-xl border border-warn/40 bg-warn-surface px-3.5 py-2.5 text-sm text-ink"
              >
                <p className="flex items-start gap-2">
                  <AlertTriangle
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-warn"
                  />
                  <span>{queryError.messagePtBr}</span>
                </p>
                <button
                  type="button"
                  onClick={() => setQueryError(null)}
                  aria-label="Dispensar aviso de URL"
                  className="grid size-6 shrink-0 cursor-pointer place-items-center rounded text-ink-soft transition hover:bg-tint hover:text-ink"
                >
                  <X aria-hidden className="size-4" />
                </button>
              </div>
            )}

            {plan && plan.warnings.length > 0 && (
              <output className="block space-y-1.5 rounded-xl border border-warn/40 bg-warn-surface px-3.5 py-2.5 text-sm text-ink">
                {plan.warnings.map((warning) => (
                  <p key={warning.code} className="flex items-start gap-2">
                    <AlertTriangle
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-warn"
                    />
                    <span>{warning.messagePtBr}</span>
                  </p>
                ))}
              </output>
            )}

            {planResult === null ? (
              <p className="flex items-center justify-center gap-3 rounded-xl border border-dashed border-line px-4 py-3.5 text-sm text-ink-soft">
                <Telescope
                  aria-hidden
                  className="size-7 shrink-0 text-thrust-text"
                />
                Escolha um destino para ver o Delta-v de cada etapa da missão.
              </p>
            ) : planResult.ok ? (
              <>
                <StepList
                  plan={planResult.value}
                  bodies={bodies}
                  selected={selected}
                  onSelect={setSelected}
                />
                <TransferWindowCard
                  origin={originBody}
                  destination={destinationBody}
                  bodies={bodies}
                  includeReturn={request.includeReturn}
                />
              </>
            ) : (
              <CoreErrorCard
                error={planResult.error}
                origin={originBody}
                onReset={missionStore.reset}
                onEnableOpm={() => missionStore.setIncludeOpm(true)}
                onOrbitAscent={() =>
                  missionStore.updateRequest({
                    includeLaunch: true,
                    includeLanding: false,
                  })
                }
              />
            )}

            <PlannerReference />
          </section>
        </div>

        <div className={`${floatingBar} md:hidden`}>
          <button type="button" onClick={openMap} className={mapButton}>
            <MapIcon aria-hidden className="size-5" />
            Mapa
          </button>
        </div>

        {mapOpened && (
          <MapDialog
            open={mapOpen}
            onClose={() => setMapOpen(false)}
            onReset={missionStore.reset}
            onShowNotes={() => setNotesOpen(true)}
            graph={graph}
            plan={plan}
            selected={selected}
            onSelect={setSelected}
          />
        )}

        <NotesDialog open={notesOpen} onClose={() => setNotesOpen(false)} />
      </main>
    </>
  );
}
