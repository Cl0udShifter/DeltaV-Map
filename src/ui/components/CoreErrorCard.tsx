import type { CelestialBody, CoreError } from '@core/index';
import { AlertCircle, Orbit, RotateCcw, Sparkles } from 'lucide-react';

interface CoreErrorCardProps {
  error: CoreError;
  origin: CelestialBody | null;
  onReset: () => void;
  onEnableOpm?: () => void;
  onOrbitAscent?: () => void;
}

const ERROR_TITLES: Record<CoreError['code'], string> = {
  INVALID_BODY_ID: 'Corpo celeste inválido',
  OPM_BODY_DISABLED: 'Outer Planets Mod desativado',
  SAME_ORIGIN_AND_DESTINATION: 'Origem e destino idênticos',
  ROUTE_UNREACHABLE: 'Rota orbital indisponível',
  INVALID_QUERY_PARAM: 'Parâmetro de URL inválido',
};

export function CoreErrorCard({
  error,
  origin,
  onReset,
  onEnableOpm,
  onOrbitAscent,
}: CoreErrorCardProps) {
  const canAscentSameBody =
    error.code === 'SAME_ORIGIN_AND_DESTINATION' &&
    origin !== null &&
    origin.canLand &&
    onOrbitAscent !== undefined;

  return (
    <div
      role="alert"
      data-testid="core-error"
      data-error-code={error.code}
      className="animate-fade-in space-y-3 rounded-xl border border-danger/40 bg-danger-surface p-4 text-sm text-ink"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle
          aria-hidden
          className="mt-0.5 size-5 shrink-0 text-danger"
        />
        <div className="space-y-1">
          <p className="font-semibold">{ERROR_TITLES[error.code]}</p>
          <p className="text-ink-soft">{error.messagePtBr}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {error.code === 'OPM_BODY_DISABLED' && onEnableOpm && (
          <button
            type="button"
            onClick={onEnableOpm}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-thrust px-3 py-1.5 text-xs font-semibold text-thrust-ink transition hover:opacity-90 active:scale-95"
          >
            <Sparkles aria-hidden className="size-3.5" />
            Ativar Outer Planets Mod
          </button>
        )}

        {canAscentSameBody && (
          <button
            type="button"
            onClick={onOrbitAscent}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-thrust px-3 py-1.5 text-xs font-semibold text-thrust-ink transition hover:opacity-90 active:scale-95"
          >
            <Orbit aria-hidden className="size-3.5" />
            Subida para órbita baixa de {origin.name}
          </button>
        )}

        <button
          type="button"
          onClick={onReset}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-thrust active:scale-95"
        >
          <RotateCcw aria-hidden className="size-3.5" />
          Voltar para Kerbin -&gt; Mun
        </button>
      </div>
    </div>
  );
}
