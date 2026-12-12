import {
  type AerobrakingMode,
  type CelestialBody,
  type MissionRequest,
  getAerobrakingOptions,
} from '@core/index';
import {
  Ban,
  CloudDownload,
  type LucideIcon,
  Orbit,
  Rocket,
  Undo2,
} from 'lucide-react';
import { useId } from 'react';
import { Capsule } from './CapsuleIcon';
import { Lander } from './LanderIcon';

const AERO_ICONS: Record<AerobrakingMode, LucideIcon> = {
  off: Ban,
  landing: Capsule,
  capture: Orbit,
};

interface TripOptionsProps {
  request: Pick<
    MissionRequest,
    'includeLaunch' | 'includeLanding' | 'includeReturn' | 'aerobraking'
  >;
  origin: CelestialBody | null;
  destination: CelestialBody | null;
  onIncludeLaunchChange: (enabled: boolean) => void;
  onIncludeLandingChange: (enabled: boolean) => void;
  onIncludeReturnChange: (enabled: boolean) => void;
  onAerobrakingChange: (mode: AerobrakingMode) => void;
}

const button =
  'relative flex cursor-pointer items-center justify-center gap-1.5 font-semibold whitespace-nowrap transition select-none has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-thrust has-disabled:cursor-not-allowed has-disabled:opacity-50';
const input = 'absolute inset-0 m-0 cursor-[inherit] appearance-none opacity-0';
const icon = 'size-4 shrink-0 text-thrust-text transition';

export function TripOptions({
  request,
  origin,
  destination,
  onIncludeLaunchChange,
  onIncludeLandingChange,
  onIncludeReturnChange,
  onAerobrakingChange,
}: TripOptionsProps) {
  const aeroLabelId = useId();
  const aerobrakingOptions = getAerobrakingOptions();

  const launchDisabled = origin !== null && !origin.canLand;
  const landingDisabled = destination !== null && !destination.canLand;

  const toggles: {
    id: string;
    label: string;
    checked: boolean;
    disabled: boolean;
    title: string;
    icon: LucideIcon;
    onChange: (checked: boolean) => void;
  }[] = [
    {
      id: 'launch',
      label: 'Decolagem',
      checked: request.includeLaunch && !launchDisabled,
      disabled: launchDisabled,
      title: launchDisabled
        ? `Não é possível decolar da superfície de ${origin?.name}`
        : 'Incluir subida da superfície da origem até órbita baixa',
      icon: Rocket,
      onChange: onIncludeLaunchChange,
    },
    {
      id: 'landing',
      label: 'Pouso',
      checked: request.includeLanding && !landingDisabled,
      disabled: landingDisabled,
      title: landingDisabled
        ? `Não é possível pousar na superfície de ${destination?.name}`
        : 'Incluir descida e pouso na superfície do destino',
      icon: Lander,
      onChange: onIncludeLandingChange,
    },
    {
      id: 'return',
      label: 'Retorno',
      checked: request.includeReturn,
      disabled: false,
      title: 'Incluir viagem de volta do destino até a origem',
      icon: Undo2,
      onChange: onIncludeReturnChange,
    },
  ];

  return (
    <fieldset>
      <legend className="mb-2.5 text-sm leading-6 font-semibold text-ink-soft">
        Opções
      </legend>

      <div className="grid grid-cols-3 gap-2">
        {toggles.map(
          ({ id, label, checked, disabled, title, icon: Icon, onChange }) => (
            <label
              key={id}
              title={title}
              className={`${button} group rounded-lg border border-line bg-surface px-2 py-2 hover:border-ink-soft has-checked:border-thrust has-checked:bg-thrust has-checked:text-thrust-ink has-disabled:hover:border-line max-[359px]:gap-1 max-[359px]:px-1 max-[359px]:text-sm`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={(event) => onChange(event.target.checked)}
                className={input}
              />
              <Icon
                aria-hidden
                className={`${icon} group-has-checked:text-thrust-ink max-[359px]:size-3.5`}
              />
              {label}
            </label>
          ),
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span
          id={aeroLabelId}
          className="flex items-center gap-1.5 text-sm font-semibold text-ink-soft"
        >
          <CloudDownload aria-hidden className="size-4" />
          Aerobraking
        </span>

        <div
          role="radiogroup"
          aria-labelledby={aeroLabelId}
          className="flex grow gap-1 rounded-xl border border-line bg-surface p-1"
        >
          {aerobrakingOptions.map((option) => {
            const Icon = AERO_ICONS[option.mode];
            return (
              <label
                key={option.mode}
                title={option.shortDescriptionPtBr}
                className={`${button} group grow rounded-lg px-2 py-1.5 text-sm text-ink-soft hover:text-ink has-checked:bg-thrust has-checked:text-thrust-ink max-[359px]:px-1`}
              >
                <input
                  type="radio"
                  name="aerobraking"
                  value={option.mode}
                  checked={request.aerobraking === option.mode}
                  onChange={() => onAerobrakingChange(option.mode)}
                  className={input}
                />
                <Icon
                  aria-hidden
                  className={`${icon} group-has-checked:text-thrust-ink max-[359px]:hidden`}
                />
                {option.labelPtBr}
              </label>
            );
          })}
        </div>
      </div>
    </fieldset>
  );
}
