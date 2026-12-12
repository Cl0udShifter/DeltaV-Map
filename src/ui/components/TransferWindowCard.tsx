import type { BodyId, CelestialBody, TransferWindowInfo } from '@core/index';
import { Compass } from 'lucide-react';
import { formatAngleDeg } from '../lib/format';

interface TransferWindowCardProps {
  origin: CelestialBody | null;
  destination: CelestialBody | null;
  bodies: readonly CelestialBody[];
  includeReturn: boolean;
}

function resolveRootPlanet(
  body: CelestialBody | null,
  byId: ReadonlyMap<BodyId, CelestialBody>,
): CelestialBody | null {
  if (!body) {
    return null;
  }
  let current: CelestialBody = body;
  while (current.parentId && current.parentId !== 'kerbol') {
    const parent = byId.get(current.parentId);
    if (!parent) {
      break;
    }
    current = parent;
  }
  return current;
}

function findTransferTarget(
  origin: CelestialBody | null,
  destination: CelestialBody | null,
  bodies: readonly CelestialBody[],
): {
  planet: CelestialBody;
  info: TransferWindowInfo;
  direction: 'from_kerbin' | 'to_kerbin';
} | null {
  const byId = new Map<BodyId, CelestialBody>(
    bodies.map((body) => [body.id, body]),
  );
  const originPlanet = resolveRootPlanet(origin, byId);
  const destPlanet = resolveRootPlanet(destination, byId);

  if (!originPlanet || !destPlanet || originPlanet.id === destPlanet.id) {
    return null;
  }

  if (originPlanet.id === 'kerbin' && destPlanet.transferWindow) {
    return {
      planet: destPlanet,
      info: destPlanet.transferWindow,
      direction: 'from_kerbin',
    };
  }

  if (destPlanet.id === 'kerbin' && originPlanet.transferWindow) {
    return {
      planet: originPlanet,
      info: originPlanet.transferWindow,
      direction: 'to_kerbin',
    };
  }

  return null;
}

export function TransferWindowCard({
  origin,
  destination,
  bodies,
  includeReturn,
}: TransferWindowCardProps) {
  const match = findTransferTarget(origin, destination, bodies);
  if (!match) {
    return null;
  }

  const { planet, info, direction } = match;
  const showFromKerbin = direction === 'from_kerbin' || includeReturn;
  const showToKerbin = direction === 'to_kerbin' || includeReturn;

  return (
    <section
      aria-label="Janela de transferência interplanetária"
      className="rounded-xl border border-line bg-surface p-3.5 text-sm"
    >
      <h2 className="mb-2.5 flex items-center gap-2 font-semibold text-ink">
        <Compass aria-hidden className="size-4 text-thrust-text" />
        Janela de transferência ({planet.name})
      </h2>

      <div
        className={`grid gap-2.5 ${showFromKerbin && showToKerbin ? 'sm:grid-cols-2' : 'grid-cols-1'}`}
      >
        {showFromKerbin && (
          <div className="rounded-lg bg-tint px-3 py-2">
            <p className="mb-1 text-xs font-semibold text-ink-soft">
              Kerbin -&gt; {planet.name}
            </p>
            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="text-ink-soft">Fase</dt>
                <dd className="font-digits text-sm font-semibold text-ink">
                  {formatAngleDeg(info.fromKerbinWindowDeg)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-soft">Ejeção</dt>
                <dd className="font-digits text-sm font-semibold text-ink">
                  {formatAngleDeg(info.fromKerbinEjectionDeg)}
                </dd>
              </div>
            </dl>
          </div>
        )}

        {showToKerbin && (
          <div className="rounded-lg bg-tint px-3 py-2">
            <p className="mb-1 text-xs font-semibold text-ink-soft">
              {planet.name} -&gt; Kerbin
            </p>
            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <dt className="text-ink-soft">Fase</dt>
                <dd className="font-digits text-sm font-semibold text-ink">
                  {formatAngleDeg(info.toKerbinWindowDeg)}
                </dd>
              </div>
              <div>
                <dt className="text-ink-soft">Ejeção</dt>
                <dd className="font-digits text-sm font-semibold text-ink">
                  {formatAngleDeg(info.toKerbinEjectionDeg)}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
