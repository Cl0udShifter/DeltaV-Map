import { type IconNode, createLucideIcon } from 'lucide-react';

const SCALE = 0.875;
const MIDDLE = 13.24;
const tilt = {
  transform: `translate(12 12) scale(${SCALE}) translate(${-MIDDLE} ${-MIDDLE}) rotate(-45 12 12)`,
  strokeWidth: 2 / SCALE,
};

const parts: IconNode = [
  ['path', { d: 'M9.5 8h5l3.5 8H6z', key: 'cone' }],
  ['path', { d: 'M5 17c4.5 2.6 9.5 2.6 14 0', key: 'shield' }],
  ['path', { d: 'M3 20.5c5.5 4 12.5 4 18 0', key: 'shock' }],
  ['path', { d: 'M8.5 1.5v2.5', key: 'wind-left' }],
  ['path', { d: 'M12 1v3', key: 'wind' }],
  ['path', { d: 'M15.5 1.5v2.5', key: 'wind-right' }],
];

export const Capsule = createLucideIcon(
  'capsule',
  parts.map(([tag, attrs]) => [tag, { ...attrs, ...tilt }]),
);
