import { type ReactNode, useEffect, useId, useRef } from 'react';
import { makeStar, scatter } from '../lib/stars';

const LAYERS = [
  { id: 'stars-a', size: 613, stars: scatter(1987, 613, 70) },
  { id: 'stars-b', size: 419, stars: scatter(2026, 419, 26) },
];

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAX_ADDED = 300;
const TAP_SLOP = 8;
const INTERACTIVE =
  'a, button, input, select, textarea, label, summary, [role], [tabindex], dialog';

export function Starfield() {
  const groupRef = useRef<SVGGElement>(null);

  useEffect(() => {
    let press: { id: number; x: number; y: number } | undefined;

    const onPointerDown = (event: PointerEvent) => {
      const onControl =
        event.target instanceof Element && event.target.closest(INTERACTIVE);
      press =
        event.isPrimary && event.button === 0 && !onControl
          ? { id: event.pointerId, x: event.clientX, y: event.clientY }
          : undefined;
    };

    const onPointerCancel = () => {
      press = undefined;
    };

    const onPointerUp = (event: PointerEvent) => {
      const start = press;
      press = undefined;
      const group = groupRef.current;
      if (!group || start?.id !== event.pointerId) {
        return;
      }
      const moved = Math.hypot(
        event.clientX - start.x,
        event.clientY - start.y,
      );
      if (moved > TAP_SLOP || !(window.getSelection()?.isCollapsed ?? true)) {
        return;
      }

      const { x, y, r, opacity, tint } = makeStar(
        Math.random,
        event.clientX,
        event.clientY,
      );
      const star = document.createElementNS(SVG_NS, 'circle');
      star.setAttribute('cx', String(x));
      star.setAttribute('cy', String(y));
      star.setAttribute('r', String(r));
      star.setAttribute('class', `star-${tint} star-added`);
      star.style.setProperty('--brightness', String(opacity));
      group.append(star);

      if (group.childElementCount > MAX_ADDED) {
        group.firstElementChild?.remove();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointercancel', onPointerCancel);
    document.addEventListener('pointerup', onPointerUp);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointercancel', onPointerCancel);
      document.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <StarSky className="fixed inset-0 -z-10" testId="starfield">
      <g ref={groupRef} data-testid="added-stars" />
    </StarSky>
  );
}

interface StarSkyProps {
  className?: string;
  testId?: string;
  children?: ReactNode;
}

export function StarSky({ className, testId, children }: StarSkyProps) {
  const prefix = useId();

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      data-testid={testId}
      className={`pointer-events-none size-full ${className ?? ''}`}
    >
      <defs>
        {LAYERS.map(({ id, size, stars }) => (
          <pattern
            key={id}
            id={`${prefix}${id}`}
            width={size}
            height={size}
            patternUnits="userSpaceOnUse"
          >
            {stars.map(({ x, y, r, opacity, tint }) => (
              <circle
                key={`${id}-${x}-${y}-${r}`}
                cx={x}
                cy={y}
                r={r}
                fillOpacity={opacity}
                className={`star-${tint}`}
              />
            ))}
          </pattern>
        ))}
      </defs>
      {LAYERS.map(({ id }) => (
        <rect
          key={id}
          className="starfield-sky"
          width="100%"
          height="100%"
          fill={`url(#${prefix}${id})`}
        />
      ))}
      {children}
    </svg>
  );
}
