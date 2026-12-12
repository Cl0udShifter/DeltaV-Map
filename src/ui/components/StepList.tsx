import type {
  BodyId,
  BodyKind,
  CelestialBody,
  GraphNodeId,
  MissionPlan,
  MissionStep,
  OrbitLayer,
} from '@core/index';
import {
  ArrowRight,
  Clock,
  CloudDownload,
  Flag,
  Globe,
  type LucideIcon,
  Moon,
  Orbit,
  Rocket,
  Satellite,
  Sun,
  Telescope,
  Undo2,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatDvCompact,
  formatDvNumber,
  formatDvRange,
  formatFlightTimePtBr,
} from '../lib/format';
import type { MapFocusSelection } from '../lib/map-highlight';
import { StepIcon } from './StepIcon';

const BODY_KIND_ICONS: Record<BodyKind, LucideIcon> = {
  star: Sun,
  planet: Globe,
  gas_giant: Orbit,
  moon: Moon,
  orbit_station: Satellite,
};

function parseNode(nodeId: GraphNodeId): {
  bodyId: BodyId;
  layer: OrbitLayer;
} {
  const [bodyId, layer] = nodeId.split(':') as [BodyId, OrbitLayer];
  return { bodyId, layer };
}

function shortBodyName(
  body: CelestialBody | undefined,
  fallback: string,
): string {
  if (!body) {
    return fallback;
  }
  if (body.id === 'keostationary') {
    return 'Geoest.';
  }
  return body.name;
}

function BodyGlyph({ body }: { body: CelestialBody | undefined }) {
  const Icon = body ? BODY_KIND_ICONS[body.kind] : Globe;
  return <Icon aria-hidden className="size-3.5 shrink-0 text-ink-soft" />;
}

function resolveManeuverTitle(
  step: MissionStep,
  fromBodyId: BodyId,
  fromLayer: OrbitLayer,
  toBodyId: BodyId,
  toLayer: OrbitLayer,
): string {
  if (step.kind === 'launch') {
    return 'Decolagem';
  }
  if (step.kind === 'landing') {
    return 'Pouso';
  }
  if (toBodyId === 'keostationary') {
    return 'Órbita Geoest.';
  }
  if (fromBodyId === 'keostationary') {
    return 'Órbita baixa';
  }
  if (fromBodyId !== toBodyId) {
    return 'Transferência';
  }
  if (fromLayer === 'low_orbit' && toLayer === 'elliptical_soi') {
    return 'Escape SOI';
  }
  if (fromLayer === 'elliptical_soi' && toLayer === 'low_orbit') {
    return 'Órbita baixa';
  }
  if (fromLayer === 'intercept' && toLayer === 'elliptical_soi') {
    return 'Captura SOI';
  }
  if (fromLayer === 'elliptical_soi' && toLayer === 'intercept') {
    return 'Escape SOI';
  }
  if (fromLayer === 'intercept' && toLayer === 'low_orbit') {
    return 'Órbita baixa';
  }
  if (fromLayer === 'low_orbit' && toLayer === 'intercept') {
    return 'Escape';
  }
  return 'Manobra';
}

function useTooltip(enabled: boolean) {
  const ref = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const shown = enabled && (hovered || focused) && !dismissed;

  useEffect(() => {
    const step = ref.current?.closest('button');
    if (!enabled || !step) {
      return;
    }
    const onFocus = () => {
      setFocused(step.matches(':focus-visible'));
      setDismissed(false);
    };
    const onBlur = () => setFocused(false);
    step.addEventListener('focus', onFocus);
    step.addEventListener('blur', onBlur);
    return () => {
      step.removeEventListener('focus', onFocus);
      step.removeEventListener('blur', onBlur);
    };
  }, [enabled]);

  useEffect(() => {
    if (!shown) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setDismissed(true);
      }
    };
    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, [shown]);

  return {
    shown,
    target: {
      ref,
      onPointerEnter: () => {
        setHovered(true);
        setDismissed(false);
      },
      onPointerLeave: () => setHovered(false),
    },
  };
}

function AeroBadge({
  savedDv,
  hint,
  isReturn,
}: {
  savedDv: number;
  hint?: string;
  isReturn?: boolean;
}) {
  const enabled = savedDv > 0 && Boolean(hint);
  const tooltip = useTooltip(enabled);

  if (!enabled) {
    return null;
  }

  return (
    <span
      {...tooltip.target}
      className="relative inline-flex items-center"
      aria-label={hint}
    >
      <CloudDownload
        aria-hidden
        className={`size-3.5 ${isReturn ? 'text-return-accent' : 'text-thrust-text'}`}
      />
      {tooltip.shown && hint && (
        <span
          aria-hidden
          data-testid="aerobraking-hint"
          className="absolute right-0 bottom-full z-20 mb-2 w-max max-w-64 animate-fade-in rounded-lg bg-ink px-3 py-1.5 font-sans text-xs font-semibold whitespace-normal text-bg shadow-lg after:absolute after:inset-x-0 after:top-full after:h-8"
        >
          {hint}
        </span>
      )}
    </span>
  );
}

function stepAeroHint(step: MissionStep): string | undefined {
  if (step.aerobrakingApplied === 'none' || step.aerobrakingSavedDv <= 0) {
    return undefined;
  }
  const kindText =
    step.aerobrakingApplied === 'landing' ? 'pouso' : 'captura orbital';
  return `Aerobraking economiza ${formatDvNumber(step.aerobrakingSavedDv)} m/s na etapa de ${kindText}.`;
}

interface StepListProps {
  plan: MissionPlan;
  bodies: readonly CelestialBody[];
  selected: MapFocusSelection;
  onSelect: (selection: MapFocusSelection) => void;
}

export function StepList({ plan, bodies, selected, onSelect }: StepListProps) {
  const bodyById = useMemo(
    () => new Map<BodyId, CelestialBody>(bodies.map((body) => [body.id, body])),
    [bodies],
  );

  if (plan.steps.length === 0) {
    return (
      <p className="flex items-center justify-center gap-3 rounded-xl border border-dashed border-line px-4 py-4 text-sm text-ink-soft">
        <Telescope aria-hidden className="size-7 shrink-0 text-thrust-text" />
        Escolha origem e destino para ver o Delta-v de cada etapa da missão.
      </p>
    );
  }

  const hasReturn = plan.returnSummary !== null;

  const toggleSelect = (target: MapFocusSelection) => {
    onSelect(selected === target ? 'total' : target);
  };

  return (
    <div className="animate-fade-in overflow-hidden rounded-xl border border-line bg-surface">
      {hasReturn && plan.returnSummary && (
        <div className="grid grid-cols-2 divide-x divide-line border-b border-line bg-surface/80 text-xs font-semibold">
          <button
            type="button"
            aria-pressed={selected === 'outbound'}
            onClick={() => toggleSelect('outbound')}
            className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-ink-soft transition hover:bg-tint hover:text-ink aria-pressed:bg-thrust-surface aria-pressed:text-thrust-text"
          >
            <span className="inline-flex items-center gap-1.5">
              <Rocket aria-hidden className="size-3.5 text-thrust-text" />
              Ida
            </span>
            <span className="font-digits text-ink">
              {formatDvCompact(
                plan.outboundSummary.dvMin,
                plan.outboundSummary.dvMax,
              )}
            </span>
          </button>

          <button
            type="button"
            aria-pressed={selected === 'return'}
            onClick={() => toggleSelect('return')}
            className="flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-ink-soft transition hover:bg-tint hover:text-ink aria-pressed:bg-return-surface aria-pressed:text-return-accent"
          >
            <span className="inline-flex items-center gap-1.5">
              <Undo2 aria-hidden className="size-3.5 text-return-accent" />
              Volta
            </span>
            <span className="font-digits text-return-accent">
              {formatDvCompact(
                plan.returnSummary.dvMin,
                plan.returnSummary.dvMax,
              )}
            </span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-[1fr_auto] items-center border-b border-line bg-tint px-3 py-2 text-[11px] font-semibold tracking-wider text-ink-soft uppercase">
        <span>Manobra</span>
        <span>Delta-v (m/s)</span>
      </div>

      <ol aria-label="Tabela de manobras" className="divide-y divide-line/60">
        {plan.steps.map((step) => {
          const isReturn = step.phase === 'return';
          const isSelected = selected === step.id;
          const from = parseNode(step.fromNode);
          const to = parseNode(step.toNode);
          const fromBody = bodyById.get(from.bodyId);
          const toBody = bodyById.get(to.bodyId);
          const title = resolveManeuverTitle(
            step,
            from.bodyId,
            from.layer,
            to.bodyId,
            to.layer,
          );
          const isTransfer = from.bodyId !== to.bodyId;
          const flightTime = formatFlightTimePtBr(step.flightTimeLabel);
          const aeroHint = stepAeroHint(step);
          const showOrbitAlt =
            !isTransfer &&
            (step.kind === 'launch' || to.layer === 'low_orbit') &&
            toBody &&
            toBody.lowOrbitAltitudeKm > 0;

          return (
            <li key={step.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                aria-label={`${step.labelPtBr}, ${formatDvCompact(step.dvMin, step.dvMax)} m/s`}
                onClick={() => toggleSelect(step.id)}
                className={`grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-2.5 px-3 py-2 text-left transition hover:bg-tint ${
                  isSelected
                    ? isReturn
                      ? 'bg-return-surface ring-1 ring-return-accent/60 ring-inset'
                      : 'bg-thrust-surface ring-1 ring-thrust/60 ring-inset'
                    : ''
                }`}
              >
                <StepIcon kind={step.kind} phase={step.phase} />

                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="flex items-center gap-1.5 text-sm leading-tight font-semibold text-ink">
                    <span>{title}</span>
                    {hasReturn && isReturn && (
                      <span className="shrink-0 rounded bg-return-accent/15 px-1.5 py-0.5 text-[10px] leading-none font-bold text-return-accent uppercase">
                        Volta
                      </span>
                    )}
                  </span>

                  <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-ink-soft">
                    {isTransfer ? (
                      <span className="inline-flex items-center gap-1">
                        <BodyGlyph body={fromBody} />
                        <span>{shortBodyName(fromBody, from.bodyId)}</span>
                        <ArrowRight
                          aria-hidden
                          className="size-3 shrink-0 text-ink-soft/75"
                        />
                        <BodyGlyph body={toBody} />
                        <span>{shortBodyName(toBody, to.bodyId)}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <BodyGlyph body={toBody} />
                        <span>{shortBodyName(toBody, to.bodyId)}</span>
                        {showOrbitAlt && (
                          <span className="font-digits text-[11px] text-ink-soft/80">
                            · {formatDvNumber(toBody.lowOrbitAltitudeKm)} km
                          </span>
                        )}
                      </span>
                    )}

                    {flightTime && (
                      <span className="inline-flex items-center gap-1 text-[11px]">
                        <span aria-hidden>·</span>
                        <Clock aria-hidden className="size-3" />
                        {flightTime}
                      </span>
                    )}

                    {step.aerobrakingApplied !== 'none' &&
                      step.aerobrakingSavedDv > 0 && (
                        <span className="text-[11px] font-medium text-thrust-text">
                          · Aerobraking
                        </span>
                      )}

                    {step.planeChangeDv > 0 && (
                      <span className="font-digits text-[11px]">
                        · +{formatDvNumber(step.planeChangeDv)} incl.
                      </span>
                    )}
                  </span>
                </span>

                <span
                  data-testid="dv"
                  className="flex shrink-0 items-center gap-1.5 font-digits text-xs font-semibold whitespace-nowrap"
                >
                  <AeroBadge
                    savedDv={step.aerobrakingSavedDv}
                    hint={aeroHint}
                    isReturn={isReturn}
                  />
                  <span
                    className={isReturn ? 'text-return-accent' : 'text-ink'}
                  >
                    {formatDvCompact(step.dvMin, step.dvMax)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        aria-pressed={selected === 'total'}
        onClick={() => onSelect('total')}
        data-testid="total"
        className="flex w-full cursor-pointer items-center justify-between gap-2 border-t border-line bg-thrust-surface px-3 py-2.5 text-left transition hover:bg-thrust/15"
      >
        <span className="flex items-center gap-2 text-sm font-bold text-ink">
          <Flag aria-hidden className="size-4 text-thrust-text" />
          Total
        </span>
        <span
          data-testid="dv"
          className="font-digits text-sm font-bold whitespace-nowrap text-thrust-text"
        >
          {formatDvRange(plan.totalDvMin, plan.totalDvMax)}
        </span>
      </button>
    </div>
  );
}
