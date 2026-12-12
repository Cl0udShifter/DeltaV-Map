import { listBodies } from '@core/index';
import { ChevronDown } from 'lucide-react';

const stockNames = listBodies({ includeOpm: false }).map((body) => body.name);
const opmOnlyNames = listBodies({ includeOpm: true })
  .filter((body) => body.opmOnly)
  .map((body) => body.name);

export function PlannerReference() {
  return (
    <details className="group border-t border-line/60 pt-2 text-sm text-ink-soft">
      <summary className="inline-flex min-h-7 cursor-pointer list-none items-center gap-1.5 rounded-lg py-0.5 font-medium text-ink-soft transition hover:text-ink pointer-coarse:min-h-11 [&::-webkit-details-marker]:hidden">
        <ChevronDown
          aria-hidden
          className="size-4 shrink-0 transition-transform group-open:rotate-180"
        />
        Sobre o mapa Delta-v e corpos celestes
      </summary>
      <div className="mt-2 space-y-3 rounded-xl border border-line bg-surface/70 p-4 leading-relaxed">
        <p>
          O <strong className="font-semibold text-ink">DeltaV Map</strong> é uma
          calculadora e mapa orbital interativo para Kerbal Space Program.
          Planeje decolagem, órbita baixa, transferência interplanetária,
          captura, aerobraking, pouso e retorno no sistema Kerbol (Stock) e no
          Outer Planets Mod.
        </p>
        <dl className="space-y-2">
          <div>
            <dt className="font-semibold text-ink">Sistema Kerbol (Stock)</dt>
            <dd>{stockNames.join(', ')}</dd>
          </div>
          <div>
            <dt className="font-semibold text-ink">Outer Planets Mod (OPM)</dt>
            <dd>{opmOnlyNames.join(', ')}</dd>
          </div>
        </dl>
      </div>
    </details>
  );
}
