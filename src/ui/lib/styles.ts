export const floatingBar =
  'fixed right-4 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 flex gap-3';

const floating =
  'cursor-pointer rounded-full bg-surface/80 text-ink-soft shadow-lg ring-[1.5px] ring-line backdrop-blur transition hover:bg-surface hover:text-ink hover:ring-thrust active:scale-95 disabled:pointer-events-none disabled:opacity-50';

export const floatingIconButton = `grid size-11 shrink-0 place-items-center ${floating}`;

export const mapButton =
  'flex animate-rise cursor-pointer items-center gap-2 rounded-full bg-thrust py-3 pr-5 pl-4 font-semibold text-thrust-ink shadow-lg transition hover:-translate-y-0.5 active:scale-95';
