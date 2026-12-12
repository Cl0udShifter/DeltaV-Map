import type {
  AerobrakingMode,
  AerobrakingOptionInfo,
  GraphEdge,
} from '../types';

const AEROBRAKING_OPTIONS: readonly AerobrakingOptionInfo[] = [
  {
    mode: 'off',
    labelPtBr: 'Desligado',
    shortDescriptionPtBr:
      'Usa apenas propulsao dos motores em todas as etapas, sem descontar Delta-v pela atmosfera.',
  },
  {
    mode: 'landing',
    labelPtBr: 'Pouso',
    shortDescriptionPtBr:
      'Usa a atmosfera para frear na descida e pouso em corpos atmosfericos, economizando o Delta-v de pouso.',
  },
  {
    mode: 'capture',
    labelPtBr: '+ Captura',
    shortDescriptionPtBr:
      'Alem do pouso, usa aerocaptura na atmosfera para entrar em orbita, economizando tambem o Delta-v de captura.',
  },
];

export function getAerobrakingOptions(): readonly AerobrakingOptionInfo[] {
  return AEROBRAKING_OPTIONS;
}

export interface AerobrakingEvaluation {
  readonly applied: 'none' | 'landing' | 'capture';
  readonly savedDvMin: number;
  readonly savedDvMax: number;
}

export function evaluateEdgeAerobraking(
  edge: GraphEdge,
  isForward: boolean,
  mode: AerobrakingMode,
): AerobrakingEvaluation {
  if (mode === 'off') {
    return { applied: 'none', savedDvMin: 0, savedDvMax: 0 };
  }

  const physicallyPossible =
    (isForward && edge.aerobrakingDirection === 'to_target') ||
    (!isForward && edge.aerobrakingDirection === 'to_source');

  if (!physicallyPossible) {
    return { applied: 'none', savedDvMin: 0, savedDvMax: 0 };
  }

  const baseMax = edge.dvMax ?? edge.dvMin;

  if (edge.burnRole === 'ascent_descent') {
    return {
      applied: 'landing',
      savedDvMin: edge.dvMin,
      savedDvMax: baseMax,
    };
  }

  if (mode === 'capture' && edge.burnRole === 'capture_escape') {
    return {
      applied: 'capture',
      savedDvMin: edge.dvMin,
      savedDvMax: baseMax,
    };
  }

  return { applied: 'none', savedDvMin: 0, savedDvMax: 0 };
}
