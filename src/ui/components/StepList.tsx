import type { MissionPlan, MissionStep } from '@core/index';
import {
  Clock,
  CloudDownload,
  Flag,
  Rocket,
  Telescope,
  Undo2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  formatDvNumber,
  formatDvRange,
  formatFlightTimePtBr,
} from '../lib/format';
import type { MapFocusSelection } from '../lib/map-highlight';
import { StepIcon } from './StepIcon';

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

function DvPill({
  dvMin,
  dvMax,
  aeroSavedDv,
  aeroText,
  accent,
}: {
  dvMin: number;
  dvMax: number;
  aeroSavedDv: number;
  aeroText?: string;
  accent?: 'total' | 'return';
}) {
  const hasAero = aeroSavedDv > 0 && Boolean(aeroText);
  const tooltip = useTooltip(hasAero);

  const toneClass =
    accent === 'total'
      ? 'bg-thrust/12 text-thrust-text'
      : accent === 'return'
        ? 'bg-return-accent/15 text-return-accent'
        : 'bg-tint text-ink';

  return (
    <span
      {...tooltip.target}
      data-testid="dv"
      className={`relative flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-1 font-digits text-sm font-semibold whitespace-nowrap ${toneClass}`}
    >
      {hasAero && (
        <CloudDownload
          aria-hidden
          className={`size-4 ${accent === 'return' ? 'text-return-accent' : 'text-thrust-text'}`}
        />
      )}
      {formatDvRange(dvMin, dvMax)}
      {tooltip.shown && aeroText && (
        <span
          aria-hidden
          data-testid="aerobraking-hint"
          className="absolute right-0 bottom-full z-10 mb-2 w-max max-w-64 animate-fade-in rounded-lg bg-ink px-3 py-1.5 font-sans text-sm font-semibold whitespace-normal text-bg shadow-lg after:absolute after:inset-x-0 after:top-full after:h-9"
        >
          {aeroText}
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
  selected: MapFocusSelection;
  onSelect: (selection: MapFocusSelection) => void;
}

const cardBase =
  'flex w-full animate-fade-in cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface p-3 text-left transition hover:border-ink-soft';
const cardOutbound = `${cardBase} aria-pressed:border-thrust aria-pressed:bg-thrust-surface aria-pressed:ring-1 aria-pressed:ring-thrust`;
const cardReturn = `${cardBase} aria-pressed:border-return-accent aria-pressed:bg-return-surface aria-pressed:ring-1 aria-pressed:ring-return-accent`;

export function StepList({ plan, selected, onSelect }: StepListProps) {
  if (plan.steps.length === 0) {
    return (
      <p className="flex items-center justify-center gap-3 rounded-xl border border-dashed border-line px-4 py-4 text-sm text-ink-soft">
        <Telescope aria-hidden className="size-7 shrink-0 text-thrust-text" />
        Escolha origem e destino para ver o Delta-v de cada etapa da missão.
      </p>
    );
  }

  const outboundSteps = plan.steps.filter((step) => step.phase === 'outbound');
  const returnSteps = plan.steps.filter((step) => step.phase === 'return');
  const hasReturn = returnSteps.length > 0 && plan.returnSummary !== null;

  const toggleSelect = (target: MapFocusSelection) => {
    onSelect(selected === target ? 'total' : target);
  };

  const renderStepRow = (step: MissionStep, index: number) => {
    const flightTime = formatFlightTimePtBr(step.flightTimeLabel);
    const aeroHint = stepAeroHint(step);
    const isReturn = step.phase === 'return';

    return (
      <li key={step.id}>
        <button
          type="button"
          aria-pressed={selected === step.id}
          onClick={() => toggleSelect(step.id)}
          style={{ animationDelay: `${Math.min(index, 10) * 35}ms` }}
          className={isReturn ? cardReturn : cardOutbound}
        >
          <StepIcon kind={step.kind} phase={step.phase} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-sm leading-snug font-medium text-ink">
              {step.labelPtBr}
            </span>
            {(flightTime || step.planeChangeDv > 0) && (
              <span className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-ink-soft">
                {flightTime && (
                  <span className="inline-flex items-center gap-1">
                    <Clock aria-hidden className="size-3" />
                    {flightTime}
                  </span>
                )}
                {step.planeChangeDv > 0 && (
                  <span className="font-digits">
                    + até {formatDvNumber(step.planeChangeDv)} m/s inclinação
                  </span>
                )}
              </span>
            )}
          </span>
          {aeroHint && <span className="sr-only">{aeroHint}</span>}
          <DvPill
            dvMin={step.dvMin}
            dvMax={step.dvMax}
            aeroSavedDv={step.aerobrakingSavedDv}
            aeroText={aeroHint}
            accent={isReturn ? 'return' : undefined}
          />
        </button>
      </li>
    );
  };

  const totalAeroHint =
    plan.totalAerobrakingSavedDv > 0
      ? `Aerobraking economiza ${formatDvNumber(plan.totalAerobrakingSavedDv)} m/s no total da missão.`
      : undefined;

  return (
    <div className="space-y-3">
      {hasReturn && (
        <button
          type="button"
          aria-pressed={selected === 'outbound'}
          onClick={() => toggleSelect('outbound')}
          className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-line/80 bg-surface/60 px-3 py-1.5 text-xs font-semibold tracking-wide text-ink-soft uppercase transition hover:border-thrust hover:text-ink aria-pressed:border-thrust aria-pressed:bg-thrust-surface aria-pressed:text-thrust-text"
        >
          <span className="inline-flex items-center gap-1.5">
            <Rocket aria-hidden className="size-3.5 text-thrust-text" />
            Fase de ida
          </span>
          <span className="font-digits text-ink">
            {formatDvRange(
              plan.outboundSummary.dvMin,
              plan.outboundSummary.dvMax,
            )}
          </span>
        </button>
      )}

      <ol aria-label="Etapas de ida" className="space-y-2">
        {outboundSteps.map((step, index) => renderStepRow(step, index))}
      </ol>

      {hasReturn && plan.returnSummary && (
        <>
          <button
            type="button"
            aria-pressed={selected === 'return'}
            onClick={() => toggleSelect('return')}
            className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-line/80 bg-surface/60 px-3 py-1.5 text-xs font-semibold tracking-wide text-ink-soft uppercase transition hover:border-return-accent hover:text-ink aria-pressed:border-return-accent aria-pressed:bg-return-surface aria-pressed:text-return-accent"
          >
            <span className="inline-flex items-center gap-1.5">
              <Undo2 aria-hidden className="size-3.5 text-return-accent" />
              Fase de retorno
            </span>
            <span className="font-digits text-return-accent">
              {formatDvRange(
                plan.returnSummary.dvMin,
                plan.returnSummary.dvMax,
              )}
            </span>
          </button>

          <ol aria-label="Etapas de retorno" className="space-y-2">
            {returnSteps.map((step, index) => renderStepRow(step, index))}
          </ol>
        </>
      )}

      <button
        type="button"
        aria-pressed={selected === 'total'}
        onClick={() => onSelect('total')}
        data-testid="total"
        className={cardOutbound}
      >
        <Flag aria-hidden className="size-5 shrink-0 text-thrust-text" />
        <span className="flex flex-1 flex-col">
          <span className="text-lg font-bold">Total</span>
          {plan.totalAerobrakingSavedDv > 0 && (
            <span className="text-xs text-ink-soft">
              Economia por aerobraking:{' '}
              <span className="font-digits font-semibold text-thrust-text">
                -{formatDvNumber(plan.totalAerobrakingSavedDv)} m/s
              </span>
            </span>
          )}
        </span>
        <DvPill
          dvMin={plan.totalDvMin}
          dvMax={plan.totalDvMax}
          aeroSavedDv={plan.totalAerobrakingSavedDv}
          aeroText={totalAeroHint}
          accent="total"
        />
      </button>
    </div>
  );
}
