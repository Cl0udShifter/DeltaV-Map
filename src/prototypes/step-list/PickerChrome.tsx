import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import './picker.css';

interface PickerChromeProps {
  names: readonly string[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onReplay: () => void;
}

export function PickerChrome({
  names,
  activeIndex,
  onSelect,
  onReplay,
}: PickerChromeProps) {
  const navRef = useRef<HTMLElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const moveHighlight = useCallback(() => {
    const el = itemRefs.current[activeIndex];
    const hl = highlightRef.current;
    if (!el || !hl) {
      return;
    }
    hl.style.width = `${el.offsetWidth}px`;
    hl.style.transform = `translateX(${el.offsetLeft}px)`;
  }, [activeIndex]);

  useLayoutEffect(() => {
    moveHighlight();
  }, [moveHighlight]);

  useEffect(() => {
    const frame1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        navRef.current?.setAttribute('data-ready', '');
      });
    });
    window.addEventListener('resize', moveHighlight);
    return () => {
      cancelAnimationFrame(frame1);
      window.removeEventListener('resize', moveHighlight);
    };
  }, [moveHighlight]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const num = Number.parseInt(event.key, 10);
      if (num >= 1 && num <= names.length) {
        onSelect(num - 1);
      } else if (event.key === 'ArrowRight') {
        onSelect((activeIndex + 1) % names.length);
      } else if (event.key === 'ArrowLeft') {
        onSelect((activeIndex - 1 + names.length) % names.length);
      } else if (event.key === 'r' || event.key === 'R') {
        onReplay();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, names.length, onSelect, onReplay]);

  return (
    <nav ref={navRef} className="proto-picker" aria-label="Prototype variants">
      <span
        ref={highlightRef}
        className="proto-picker-highlight"
        aria-hidden="true"
      />
      {names.map((name, index) => (
        <button
          key={name}
          ref={(el) => {
            itemRefs.current[index] = el;
          }}
          type="button"
          className="proto-picker-item"
          data-active={index === activeIndex ? '' : undefined}
          aria-current={index === activeIndex ? 'true' : undefined}
          onClick={() => onSelect(index)}
        >
          {name}
        </button>
      ))}
      <span className="proto-picker-divider" aria-hidden="true" />
      <button
        type="button"
        className="proto-picker-item proto-picker-replay"
        aria-label="Replay animation (R)"
        onClick={onReplay}
      >
        ↻
      </button>
    </nav>
  );
}
