import { type BodyId, isOpmOnlyBodyId } from '@core/index';

const BASE = import.meta.env.BASE_URL;

export function planetImageUrl(bodyId: BodyId): string {
  if (bodyId === 'keostationary') {
    return `${BASE}planets/kerbin.webp`;
  }
  if (isOpmOnlyBodyId(bodyId)) {
    return `${BASE}planets/outer-planets/${bodyId}.webp`;
  }
  return `${BASE}planets/${bodyId}.webp`;
}

export function mapSvgUrl(includeOpm: boolean): string {
  return includeOpm ? `${BASE}maps/dv-map-opm.svg` : `${BASE}maps/dv-map.svg`;
}
