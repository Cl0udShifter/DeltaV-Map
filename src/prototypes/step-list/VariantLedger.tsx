import type { MissionPlan } from '@core/index';
import type { MapFocusSelection } from '@ui/index';
import { StepIcon } from '@ui/index';
import { formatDvCompact, formatDvNumber, formatDvRange } from '@ui/lib/format';
import { CloudDownload, Flag } from 'lucide-react';

interface VariantProps {
  plan: MissionPlan;
  selected: MapFocusSelection;
  onSelect: (selection: MapFocusSelection) => void;
}

/** Variante 3: Telemetria (tabela densa estilo controle de missao com colunas alinhadas). */
export function VariantLedger({ plan, selected, onSelect }: VariantProps) {
  return (
    <div className="animate-fade-in overflow-hidden rounded-xl border border-line bg-surface">
      <div className="grid grid-cols-[1fr_auto] items-center border-b border-line bg-tint px-3 py-2 text-[11px] font-semibold tracking-wider text-ink-soft uppercase">
        <span>Manobra</span>
        <span>Delta-v (m/s)</span>
      </div>

      <ol aria-label="Tabela de manobras" className="divide-y divide-line/60">
        {plan.steps.map((step) => {
          const isReturn = step.phase === 'return';
          const isSelected = selected === step.id;
          return (
            <li key={step.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(isSelected ? 'total' : step.id)}
                className={`grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-2.5 px-3 py-2 text-left text-sm transition hover:bg-tint ${
                  isSelected
                    ? isReturn
                      ? 'bg-return-surface'
                      : 'bg-thrust-surface'
                    : ''
                }`}
              >
                <StepIcon kind={step.kind} phase={step.phase} />
                <span className="min-w-0 truncate">
                  <span
                    className={`mr-1.5 inline-block rounded px-1 py-0.5 text-[10px] font-bold uppercase ${
                      isReturn
                        ? 'bg-return-accent/15 text-return-accent'
                        : 'bg-thrust/15 text-thrust-text'
                    }`}
                  >
                    {isReturn ? 'Volta' : 'Ida'}
                  </span>
                  <span className="text-ink">{step.labelPtBr}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 font-digits text-xs font-semibold">
                  {step.aerobrakingSavedDv > 0 && (
                    <span
                      title={`Economia de ${formatDvNumber(step.aerobrakingSavedDv)} m/s por aerobraking`}
                      className="inline-flex items-center gap-0.5 text-thrust-text"
                    >
                      <CloudDownload aria-hidden className="size-3.5" />
                    </span>
                  )}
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
        className="flex w-full cursor-pointer items-center justify-between border-t border-line bg-thrust-surface px-3 py-2.5 text-left transition hover:bg-thrust/15"
      >
        <span className="flex items-center gap-2 text-sm font-bold text-ink">
          <Flag aria-hidden className="size-4 text-thrust-text" />
          Total
          {plan.totalAerobrakingSavedDv > 0 && (
            <span className="font-digits text-xs font-semibold text-thrust-text">
              (-{formatDvNumber(plan.totalAerobrakingSavedDv)} aero)
            </span>
          )}
        </span>
        <span className="font-digits text-sm font-bold text-thrust-text">
          {formatDvRange(plan.totalDvMin, plan.totalDvMax)}
        </span>
      </button>
    </div>
  );
}
