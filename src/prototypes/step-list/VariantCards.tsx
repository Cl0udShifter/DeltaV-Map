import type { MissionPlan } from '@core/index';
import type { MapFocusSelection } from '@ui/index';
import { StepList } from '@ui/index';

interface VariantProps {
  plan: MissionPlan;
  selected: MapFocusSelection;
  onSelect: (selection: MapFocusSelection) => void;
}

/** Variante 1: Cartoes independentes (modelo atual). */
export function VariantCards({ plan, selected, onSelect }: VariantProps) {
  return <StepList plan={plan} selected={selected} onSelect={onSelect} />;
}
