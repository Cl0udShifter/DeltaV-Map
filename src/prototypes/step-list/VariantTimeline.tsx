import type { MissionPlan, MissionStep } from '@core/index';
import type { MapFocusSelection } from '@ui/index';
import { StepIcon } from '@ui/index';
import {
  formatDvNumber,
  formatDvRange,
  formatFlightTimePtBr,
} from '@ui/lib/format';
import { Clock, CloudDownload, Flag } from 'lucide-react';
import { useState } from 'react';

interface VariantProps {
  plan: MissionPlan;
  selected: MapFocusSelection;
  onSelect: (selection: MapFocusSelection) => void;
}

type PhaseTab = 'all' | 'outbound' | 'return';

/** Variante 2: Linha Orbital (trilho vertical estilo metro + abas de fase + barra proporcional de Delta-v). */
export function VariantTimeline({ plan, selected, onSelect }: VariantProps) {
  const hasReturn = plan.returnSummary !== null;
  const [tab, setTab] = useState<PhaseTab>('all');

  const visibleSteps =
    tab === 'all'
      ? plan.steps
      : plan.steps.filter((step) => step.phase === tab);

  const maxStepDv = Math.max(1, ...plan.steps.map((step) => step.dvMax));

  const switchTab = (next: PhaseTab) => {
    setTab(next);
    if (next === 'all') {
      onSelect('total');
    } else {
      onSelect(next);
    }
  };

  const renderNode = (step: MissionStep, index: number, isLast: boolean) => {
    const isReturn = step.phase === 'return';
    const isSelected = selected === step.id;
    const sharePct = Math.max(4, Math.round((step.dvMax / maxStepDv) * 100));
    const flightTime = formatFlightTimePtBr(step.flightTimeLabel);

    return (
      <li
        key={step.id}
        style={{ animationDelay: `${Math.min(index, 10) * 30}ms` }}
        className="relative animate-fade-in pl-7"
      >
        {!isLast && (
          <span
            aria-hidden
            className={`absolute top-6 bottom-0 left-[0.5625rem] w-0.5 ${
              isReturn ? 'bg-return-accent/40' : 'bg-thrust/40'
            }`}
          />
        )}
        <span
          aria-hidden
          className={`absolute top-3.5 left-1 grid size-3 place-items-center rounded-full ring-2 ring-surface transition-transform ${
            isSelected ? 'scale-125' : ''
          } ${isReturn ? 'bg-return-accent' : 'bg-thrust'}`}
        />

        <button
          type="button"
          aria-pressed={isSelected}
          onClick={() => onSelect(isSelected ? 'total' : step.id)}
          className={`mb-2 flex w-full cursor-pointer flex-col gap-1.5 rounded-xl border border-line bg-surface px-3 py-2.5 text-left transition hover:border-ink-soft ${
            isReturn
              ? 'aria-pressed:border-return-accent aria-pressed:bg-return-surface aria-pressed:ring-1 aria-pressed:ring-return-accent'
              : 'aria-pressed:border-thrust aria-pressed:bg-thrust-surface aria-pressed:ring-1 aria-pressed:ring-thrust'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-ink">
              <StepIcon kind={step.kind} phase={step.phase} />
              <span className="truncate">{step.labelPtBr}</span>
            </span>
            <span
              className={`shrink-0 font-digits text-sm font-semibold ${
                isReturn ? 'text-return-accent' : 'text-ink'
              }`}
            >
              {formatDvRange(step.dvMin, step.dvMax)}
            </span>
          </div>

          <div className="h-1 w-full overflow-hidden rounded-full bg-tint">
            <div
              style={{ width: `${sharePct}%` }}
              className={`h-full rounded-full transition-all duration-300 ${
                step.dvMin === 0
                  ? 'bg-thrust/40'
                  : isReturn
                    ? 'bg-return-accent'
                    : 'bg-thrust'
              }`}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
            <span className="flex items-center gap-2">
              {flightTime && (
                <span className="inline-flex items-center gap-1">
                  <Clock aria-hidden className="size-3" />
                  {flightTime}
                </span>
              )}
              {step.planeChangeDv > 0 && (
                <span className="font-digits">
                  +{formatDvNumber(step.planeChangeDv)} incl.
                </span>
              )}
            </span>
            {step.aerobrakingSavedDv > 0 && (
              <span className="inline-flex items-center gap-1 font-digits font-semibold text-thrust-text">
                <CloudDownload aria-hidden className="size-3" />-
                {formatDvNumber(step.aerobrakingSavedDv)} m/s
              </span>
            )}
          </div>
        </button>
      </li>
    );
  };

  return (
    <div className="space-y-3">
      {hasReturn && (
        <div
          role="tablist"
          aria-label="Filtrar fase da missão"
          className="grid grid-cols-3 gap-1 rounded-xl border border-line bg-surface p-1 text-xs font-semibold"
        >
          {(
            [
              ['all', `Todas (${plan.steps.length})`],
              ['outbound', 'Ida'],
              ['return', 'Volta'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => switchTab(id)}
              className={`cursor-pointer rounded-lg py-1.5 transition ${
                tab === id
                  ? id === 'return'
                    ? 'bg-return-accent text-thrust-ink'
                    : 'bg-thrust text-thrust-ink'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      <ol aria-label="Linha orbital de etapas" className="relative">
        {visibleSteps.map((step, index) =>
          renderNode(step, index, index === visibleSteps.length - 1),
        )}
      </ol>

      <button
        type="button"
        aria-pressed={selected === 'total'}
        onClick={() => onSelect('total')}
        className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-thrust/60 bg-thrust-surface px-3.5 py-3 text-left transition hover:border-thrust"
      >
        <span className="flex items-center gap-2.5">
          <Flag aria-hidden className="size-5 text-thrust-text" />
          <span className="flex flex-col">
            <span className="text-base font-bold text-ink">
              Total da missão
            </span>
            {plan.totalAerobrakingSavedDv > 0 && (
              <span className="font-digits text-xs text-thrust-text">
                -{formatDvNumber(plan.totalAerobrakingSavedDv)} m/s aerobraking
              </span>
            )}
          </span>
        </span>
        <span className="rounded-lg bg-thrust/15 px-2.5 py-1 font-digits text-sm font-bold text-thrust-text">
          {formatDvRange(plan.totalDvMin, plan.totalDvMax)}
        </span>
      </button>
    </div>
  );
}
