import type { MissionPhase, StepKind } from '@core/index';
import {
  Flag,
  type LucideIcon,
  Orbit,
  Rocket,
  Undo2,
  Waypoints,
} from 'lucide-react';
import { Lander } from './LanderIcon';

export type StepVisualKind = StepKind | 'outbound' | 'return' | 'total';

const ICONS: Record<StepVisualKind, LucideIcon> = {
  launch: Rocket,
  landing: Lander,
  capture: Orbit,
  transfer: Waypoints,
  outbound: Rocket,
  return: Undo2,
  total: Flag,
};

interface StepIconProps {
  kind: StepVisualKind;
  phase?: MissionPhase;
}

export function StepIcon({ kind, phase }: StepIconProps) {
  const Icon = ICONS[kind];
  const colorClass =
    kind === 'return' || phase === 'return'
      ? 'text-return-accent'
      : 'text-thrust-text';
  return <Icon aria-hidden className={`size-5 shrink-0 ${colorClass}`} />;
}
