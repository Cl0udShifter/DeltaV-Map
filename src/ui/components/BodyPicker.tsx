import type { BodyId, CelestialBody } from '@core/index';
import { CornerDownRight, Orbit } from 'lucide-react';
import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react';
import { planetImageUrl } from '../lib/assets';

interface BodyPickerProps {
  label: string;
  placeholder: string;
  bodies: readonly CelestialBody[];
  value: CelestialBody | null;
  onChange: (bodyId: BodyId) => void;
}

function getIndentLevel(
  body: CelestialBody,
  byId: ReadonlyMap<BodyId, CelestialBody>,
): 0 | 1 | 2 {
  if (
    body.kind === 'star' ||
    body.kind === 'planet' ||
    body.kind === 'gas_giant'
  ) {
    return 0;
  }
  const parent = body.parentId ? byId.get(body.parentId) : undefined;
  if (parent && parent.kind === 'moon') {
    return 2;
  }
  return 1;
}

function BodyAvatar({
  body,
  sizeClass,
}: {
  body: CelestialBody;
  sizeClass: string;
}) {
  if (body.id === 'keostationary') {
    return (
      <span
        aria-hidden
        className={`grid shrink-0 place-items-center rounded-full bg-thrust/15 text-thrust-text ${sizeClass}`}
      >
        <Orbit className="size-4" />
      </span>
    );
  }

  return (
    <img
      src={planetImageUrl(body.id)}
      alt=""
      loading="lazy"
      className={`shrink-0 ${sizeClass}`}
    />
  );
}

export function BodyPicker({
  label,
  placeholder,
  bodies,
  value,
  onChange,
}: BodyPickerProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const typeahead = useRef({ text: '', at: 0 });
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const optionId = (index: number) => `${id}-option-${index}`;

  const byId = new Map<BodyId, CelestialBody>(
    bodies.map((body) => [body.id, body]),
  );

  const selectedIndex = value
    ? bodies.findIndex((body) => body.id === value.id)
    : -1;

  function show(fromArrows = false) {
    setActive(selectedIndex >= 0 || !fromArrows ? selectedIndex : 0);
    setOpen(true);
  }

  function choose(index: number) {
    const body = bodies[index];
    if (body && index !== selectedIndex) {
      onChange(body.id);
    }
    setOpen(false);
  }

  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  useEffect(() => {
    if (open && active >= 0) {
      listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
    }
  }, [open, active]);

  function findByTyping(key: string): number {
    const now = Date.now();
    const state = typeahead.current;
    state.text = now - state.at < 700 ? state.text + key : key;
    state.at = now;
    const prefix = state.text.toLowerCase();
    return bodies.findIndex((body) =>
      body.name.toLowerCase().startsWith(prefix),
    );
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const last = bodies.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(active + 1, last),
      ArrowUp: Math.max(active - 1, 0),
      Home: 0,
      End: last,
      PageDown: Math.min(active + 10, last),
      PageUp: Math.max(active - 10, 0),
    };

    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        show(true);
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        show();
      } else if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        show();
        setActive(moves[event.key] ?? 0);
      }
      return;
    }

    if (event.key in moves) {
      event.preventDefault();
      setActive(moves[event.key] ?? active);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(active);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
    } else if (event.key === 'Tab') {
      choose(active);
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
      const match = findByTyping(event.key);
      if (match >= 0) {
        setActive(match);
      }
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        // biome-ignore lint/a11y/useSemanticElements: WAI-ARIA APG select-only combobox with planet icons and hierarchy
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={
          open && active >= 0 ? optionId(active) : undefined
        }
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className="flex h-14 w-full cursor-pointer items-center gap-3 rounded-lg pr-16 pl-2.5 text-left transition hover:bg-tint aria-expanded:bg-tint"
      >
        {value ? (
          <BodyAvatar body={value} sizeClass="size-9" />
        ) : (
          <span
            aria-hidden
            className="grid size-9 shrink-0 place-items-center rounded-full border border-dashed border-ink-soft bg-surface text-sm text-ink-soft"
          >
            ?
          </span>
        )}
        <span
          id={labelId}
          className="w-14 shrink-0 text-sm font-semibold text-ink-soft"
        >
          {label}
        </span>
        <span
          data-testid="body-name"
          className={`min-w-0 truncate text-lg font-semibold ${value ? '' : 'text-ink-soft'}`}
        >
          {value?.name ?? placeholder}
        </span>
      </button>

      <div
        ref={listRef}
        id={listId}
        // biome-ignore lint/a11y/useSemanticElements: custom listbox with planet icons and orbital hierarchy
        role="listbox"
        tabIndex={-1}
        aria-labelledby={labelId}
        hidden={!open}
        className="absolute top-full left-0 z-50 mt-2 max-h-80 w-max min-w-full animate-fade-in overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-1.5 shadow-2xl"
      >
        {bodies.map((body, index) => {
          const indent = getIndentLevel(body, byId);
          const paddingClass =
            indent === 0 ? 'pl-2' : indent === 1 ? 'pl-5' : 'pl-11';

          return (
            // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard navigation is handled on the combobox trigger via aria-activedescendant
            <div
              key={body.id}
              id={optionId(index)}
              // biome-ignore lint/a11y/useSemanticElements: custom listbox option
              role="option"
              tabIndex={-1}
              aria-selected={index === selectedIndex}
              onPointerDown={(event) => event.preventDefault()}
              onClick={() => choose(index)}
              onPointerMove={() => setActive(index)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-lg py-1.5 pr-3 ${paddingClass} ${
                index === active ? 'bg-tint' : ''
              } aria-selected:font-semibold aria-selected:text-thrust-text`}
            >
              {indent > 0 && (
                <CornerDownRight
                  aria-hidden
                  className="size-4 shrink-0 text-ink-soft"
                />
              )}
              <BodyAvatar
                body={body}
                sizeClass={indent === 0 ? 'size-8' : 'size-6'}
              />
              <span className="truncate">{body.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
