import { use, useEffect, useRef } from 'react';
import { mapSvgUrl } from '../lib/assets';
import { type MapHighlight, applyHighlight } from '../lib/map-highlight';

const svgCache = new Map<string, Promise<{ __html: string }>>();

function loadMapMarkup(includeOpm: boolean): Promise<{ __html: string }> {
  const url = mapSvgUrl(includeOpm);
  let cached = svgCache.get(url);
  if (!cached) {
    cached = fetch(url).then(async (response) => {
      if (!response.ok) {
        throw new Error(`Falha ao carregar o mapa SVG (${response.status}).`);
      }
      return { __html: await response.text() };
    });
    svgCache.set(url, cached);
  }
  return cached;
}

interface DvMapProps {
  includeOpm: boolean;
  highlight: MapHighlight;
  className?: string;
}

export function DvMap({ includeOpm, highlight, className }: DvMapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const html = use(loadMapMarkup(includeOpm));

  useEffect(() => {
    void html;
    const svg = ref.current?.querySelector('svg');
    if (svg) {
      applyHighlight(svg, highlight);
    }
  }, [highlight, html]);

  return (
    <div
      ref={ref}
      role="img"
      aria-label={
        includeOpm
          ? 'Mapa de Delta-v do sistema Kerbol com Outer Planets Mod'
          : 'Mapa de Delta-v do sistema Kerbol'
      }
      // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted local SVG map asset bundled in public/maps/
      dangerouslySetInnerHTML={html}
      className={`dv-map-art [&_svg]:block [&_svg]:h-auto [&_svg]:w-full ${className ?? ''}`}
    />
  );
}
