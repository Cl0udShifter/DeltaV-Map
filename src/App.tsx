import { createMissionStore } from '@state/index';
import {
  BodyPicker,
  DvMap,
  Header,
  MapDialog,
  type MapFocusSelection,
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
  AlertCircle,
  AlertTriangle,
  ArrowUpDown,
  Calculator,
  MapIcon,
  Maximize2,
  RotateCcw,
} from 'lucide-react';
import {
  Suspense,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';

const missionStore = createMissionStore();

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
    () => bodies.find((body) => body.id === request.destinationBodyId) ?? null,
    [bodies, request.destinationBodyId],
  );

  const plan = planResult.ok ? planResult.value : null;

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
                <Suspense
                  fallback={
                    <div className="aspect-4/3 animate-pulse rounded-2xl bg-tint" />
                  }
                >
                  <DvMap includeOpm={graph.includeOpm} highlight={highlight} />
                </Suspense>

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
                aria-label="Inverter origem e destino"
                title="Inverter rota"
                className="absolute top-1/2 right-4 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink-soft transition hover:border-thrust hover:text-ink active:scale-90"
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

            {planResult.ok ? (
              <>
                <StepList
                  plan={planResult.value}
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
              <div
                role="alert"
                className="space-y-2.5 rounded-xl border border-danger/40 bg-danger-surface p-4 text-sm text-ink"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 text-danger"
                  />
                  <div className="space-y-1">
                    <p className="font-semibold">
                      Não foi possível calcular esta rota
                    </p>
                    <p className="text-ink-soft">
                      {planResult.error.messagePtBr}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={missionStore.reset}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-thrust"
                >
                  <RotateCcw aria-hidden className="size-3.5" />
                  Voltar para Kerbin -&gt; Mun
                </button>
              </div>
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
