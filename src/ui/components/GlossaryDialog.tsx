import { type GlossaryIconId, getGlossarySections } from '@core/index';
import { Orbit, Radio, Rocket, Undo2 } from 'lucide-react';
import { Capsule } from './CapsuleIcon';
import { Lander } from './LanderIcon';
import { Modal } from './Modal';

function GlossaryIcon({ iconId }: { iconId: GlossaryIconId }) {
  switch (iconId) {
    case 'aerobraking':
      return (
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-5 shrink-0 text-thrust-text"
        >
          <path d="M7 6v12l11-6z" fill="currentColor" />
        </svg>
      );
    case 'aerobraking_landing':
      return (
        <Capsule aria-hidden className="size-4 shrink-0 text-thrust-text" />
      );
    case 'aerobraking_capture':
      return <Orbit aria-hidden className="size-4 shrink-0 text-thrust-text" />;
    case 'launch':
      return (
        <Rocket aria-hidden className="size-5 shrink-0 text-thrust-text" />
      );
    case 'landing':
      return (
        <Lander aria-hidden className="size-5 shrink-0 text-thrust-text" />
      );
    case 'return':
      return (
        <Undo2 aria-hidden className="size-5 shrink-0 text-return-accent" />
      );
    case 'plane_change':
      return (
        <span
          aria-hidden
          className="inline-block -rotate-45 font-digits text-[11px] leading-none font-bold text-ink"
        >
          340
        </span>
      );
    case 'intercept':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="size-5 shrink-0 text-ink"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M12 6.5a5.5 5.5 0 0 1 5.5 5.5" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'elliptical_soi':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
          className="size-5 shrink-0 text-ink"
        >
          <circle cx="12" cy="12" r="9" />
          <ellipse
            cx="12"
            cy="12"
            rx="6.2"
            ry="3.6"
            transform="rotate(-30 12 12)"
          />
          <circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case 'low_orbit':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="size-5 shrink-0 text-ink"
        >
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4.5" />
        </svg>
      );
    case 'jet_engine':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
          className="size-5 shrink-0 text-ink"
        >
          <circle cx="12" cy="12" r="5" />
          <path
            d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'relay_antenna':
      return <Radio aria-hidden className="size-5 shrink-0 text-thrust-text" />;
  }
}

interface GlossaryDialogProps {
  open: boolean;
  onClose: () => void;
}

export function GlossaryDialog({ open, onClose }: GlossaryDialogProps) {
  const sections = getGlossarySections();

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Guia de símbolos e opções"
      className="max-h-[85dvh] w-[min(44rem,calc(100%-2rem))] overflow-y-auto"
    >
      <div className="space-y-5 text-sm leading-relaxed">
        {sections.map((section) => (
          <section key={section.category} className="space-y-2.5">
            <h3 className="text-xs font-bold tracking-wider text-ink-soft uppercase">
              {section.titlePtBr}
            </h3>

            <ul className="space-y-2">
              {section.entries.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-line bg-bg/50 p-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-surface">
                      <GlossaryIcon iconId={entry.iconId} />
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="font-semibold text-ink">
                        {entry.titlePtBr}
                      </p>
                      <p className="text-ink-soft">{entry.descriptionPtBr}</p>
                    </div>
                  </div>

                  {entry.subItems && entry.subItems.length > 0 && (
                    <ul className="mt-2.5 grid gap-2 border-t border-line/70 pt-2.5 sm:grid-cols-2">
                      {entry.subItems.map((sub) => (
                        <li
                          key={sub.id}
                          className="flex items-start gap-2.5 rounded-lg bg-tint px-3 py-2"
                        >
                          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-surface ring-1 ring-line">
                            <GlossaryIcon iconId={sub.iconId} />
                          </span>
                          <div className="min-w-0 space-y-0.5">
                            <p className="text-xs font-semibold text-ink">
                              {sub.titlePtBr}
                            </p>
                            <p className="text-xs text-ink-soft">
                              {sub.descriptionPtBr}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Modal>
  );
}
