import { getGraphSnapshot, planMission } from '@core/index';
import {
  DvMap,
  Header,
  MapErrorBoundary,
  type MapFocusSelection,
  MapLoadingFallback,
  Starfield,
  computeMapHighlight,
} from '@ui/index';
import { Suspense, useCallback, useMemo, useState } from 'react';
import { PickerChrome } from './PickerChrome';
import { VariantCards } from './VariantCards';
import { VariantLedger } from './VariantLedger';
import { VariantTimeline } from './VariantTimeline';

const VARIANTS = [
  { name: 'Cartões', Component: VariantCards },
  { name: 'Linha Orbital', Component: VariantTimeline },
  { name: 'Telemetria', Component: VariantLedger },
] as const;

const SAMPLE_REQUEST = {
  originBodyId: 'kerbin',
  destinationBodyId: 'duna',
  includeLaunch: true,
  includeLanding: true,
  includeReturn: true,
  aerobraking: 'landing',
  includeOpm: false,
} as const;

function readInitialIndex(): number {
  const raw = Number.parseInt(
    new URLSearchParams(window.location.search).get('v') ?? '1',
    10,
  );
  if (Number.isNaN(raw) || raw < 1 || raw > VARIANTS.length) {
    return 0;
  }
  return raw - 1;
}

export default function StepListPrototype() {
  const [activeIndex, setActiveIndex] = useState(readInitialIndex);
  const [replayKey, setReplayKey] = useState(0);
  const [selected, setSelected] = useState<MapFocusSelection>('total');

  const graph = useMemo(() => getGraphSnapshot({ includeOpm: false }), []);
  const planResult = useMemo(() => planMission(SAMPLE_REQUEST), []);
  const plan = planResult.ok ? planResult.value : null;

  const highlight = useMemo(
    () => computeMapHighlight(graph, plan, selected),
    [graph, plan, selected],
  );

  const handleSelectVariant = useCallback((index: number) => {
    setActiveIndex(index);
    setSelected('total');
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(index + 1));
    window.history.replaceState(null, '', url);
  }, []);

  const handleReplay = useCallback(() => {
    setReplayKey((key) => key + 1);
  }, []);

  const currentVariant = VARIANTS[activeIndex] ?? VARIANTS[0];
  const VariantComponent = currentVariant.Component;

  return (
    <>
      <Starfield />
      <Header />
      <main className="mx-auto max-w-(--shell-width) px-4 pt-6 pb-24 md:py-5 lg:px-6">
        <div className="grid gap-6 md:grid-cols-[minmax(0,var(--map-width))_21rem] md:justify-center lg:grid-cols-[minmax(0,var(--map-width))_25rem] lg:gap-8">
          <div className="hidden md:block">
            <div className="sticky top-[calc(3.5rem+1px+1.25rem)] pr-14">
              <MapErrorBoundary>
                <Suspense fallback={<MapLoadingFallback />}>
                  <DvMap includeOpm={false} highlight={highlight} />
                </Suspense>
              </MapErrorBoundary>
            </div>
          </div>

          <section className="space-y-4">
            <div className="rounded-xl border border-line bg-surface/70 px-3.5 py-2.5 text-xs text-ink-soft">
              Missão de demonstração:{' '}
              <strong className="text-ink">Kerbin -&gt; Duna</strong> (ida +
              volta, aerobraking no pouso). Clique em qualquer etapa para
              destacar no mapa.
            </div>

            {plan && (
              <div key={`${activeIndex}-${replayKey}`}>
                <VariantComponent
                  plan={plan}
                  selected={selected}
                  onSelect={setSelected}
                />
              </div>
            )}
          </section>
        </div>
      </main>

      <PickerChrome
        names={VARIANTS.map((variant) => variant.name)}
        activeIndex={activeIndex}
        onSelect={handleSelectVariant}
        onReplay={handleReplay}
      />
    </>
  );
}
