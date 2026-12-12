import type { MissionPlan, OrbitalGraph } from '@core/index';
import { Calculator, RotateCcw, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { formatDvCompact } from '../lib/format';
import {
  type MapFocusSelection,
  computeMapHighlight,
} from '../lib/map-highlight';
import { floatingIconButton } from '../lib/styles';
import { MapViewer } from './MapViewer';
import { Modal } from './Modal';
import { StepIcon } from './StepIcon';

const EDGE = 16;
const PEEK = 40;

function reveal(step: HTMLElement, smooth = true) {
  const item = step.closest('li');
  const list = item?.parentElement;
  if (!item || !list) {
    return;
  }
  const to = (
    scroll: number,
    view: number,
    start: number,
    end: number,
    before: number,
    after: number,
  ) => {
    const room = end - start + before + after + 2 * EDGE <= view;
    const from = start - EDGE - (room ? before : 0);
    const until = end + EDGE + (room ? after : 0);
    return from < scroll ? from : until > scroll + view ? until - view : scroll;
  };
  const prev = item.previousElementSibling ? PEEK : 0;
  const next = item.nextElementSibling ? PEEK : 0;
  list.scrollTo({
    left: to(
      list.scrollLeft,
      list.clientWidth,
      item.offsetLeft,
      item.offsetLeft + item.offsetWidth,
      prev,
      next,
    ),
    top: to(
      list.scrollTop,
      list.clientHeight,
      item.offsetTop,
      item.offsetTop + item.offsetHeight,
      prev,
      next,
    ),
    behavior:
      smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'smooth'
        : 'auto',
  });
}

interface MapDialogProps {
  open: boolean;
  onClose: () => void;
  onReset: () => void;
  onShowNotes: () => void;
  graph: OrbitalGraph;
  plan: MissionPlan | null;
  selected: MapFocusSelection;
  onSelect: (selection: MapFocusSelection) => void;
}

export function MapDialog({
  open,
  onClose,
  onReset,
  onShowNotes,
  graph,
  plan,
  selected,
  onSelect,
}: MapDialogProps) {
  const [resets, setResets] = useState(0);
  const highlight = useMemo(
    () => computeMapHighlight(graph, plan, selected),
    [graph, plan, selected],
  );
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const frame = requestAnimationFrame(() => {
      const picked = listRef.current?.querySelector<HTMLElement>(
        '[aria-pressed="true"]',
      );
      if (picked && picked.dataset.step !== 'total') {
        reveal(picked, false);
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Mapa de Delta-v"
      hideHeader
      className="h-dvh max-h-none w-screen max-w-none flex-col rounded-none border-0 open:flex"
      bodyClassName="relative min-h-0 flex-1"
    >
      {open && (
        <MapViewer
          includeOpm={graph.includeOpm}
          highlight={highlight}
          resets={resets}
          controls={
            <>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setResets((n) => n + 1);
                    onReset();
                  }}
                  aria-label="Resetar rota"
                  title="Resetar rota"
                  className={`${floatingIconButton} md:hidden`}
                >
                  <RotateCcw aria-hidden className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar mapa"
                  title="Fechar"
                  className={floatingIconButton}
                >
                  <X aria-hidden className="size-5" />
                </button>
              </div>
              <button
                type="button"
                onClick={onShowNotes}
                aria-label="Como ler os números"
                title="Como ler os números"
                className={floatingIconButton}
              >
                <Calculator aria-hidden className="size-5" />
              </button>
            </>
          }
          footer={
            <div className="pb-[max(1rem,env(safe-area-inset-bottom))]">
              {plan && plan.steps.length > 0 ? (
                <ul
                  ref={listRef}
                  aria-label="Destacar etapa no mapa"
                  className="pointer-events-auto relative flex gap-2 overflow-x-auto px-4 py-1 justify-center-safe [mask-image:linear-gradient(to_right,transparent,#000_1rem,#000_calc(100%-1rem),transparent)] [scrollbar-width:none] md:max-h-[calc(100dvh-20rem)] md:flex-col md:items-end md:justify-start md:overflow-y-auto md:px-1 md:[mask-image:none]"
                >
                  {plan.steps.map((step) => (
                    <li key={step.id} className="shrink-0">
                      <button
                        type="button"
                        aria-pressed={selected === step.id}
                        data-step={step.id}
                        aria-label={`${step.labelPtBr}, ${formatDvCompact(step.dvMin, step.dvMax)} m/s`}
                        title={`${step.labelPtBr} (${formatDvCompact(step.dvMin, step.dvMax)} m/s)`}
                        onClick={(event) => {
                          onSelect(selected === step.id ? 'total' : step.id);
                          reveal(event.currentTarget);
                        }}
                        className={`flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-surface/90 pr-3.5 pl-3 font-digits text-sm font-semibold whitespace-nowrap shadow-lg ring-1 ring-line backdrop-blur transition hover:bg-surface ${
                          step.phase === 'return'
                            ? 'aria-pressed:bg-return-surface aria-pressed:ring-2 aria-pressed:ring-return-accent'
                            : 'aria-pressed:bg-thrust-surface aria-pressed:ring-2 aria-pressed:ring-thrust'
                        }`}
                      >
                        <StepIcon kind={step.kind} phase={step.phase} />
                        {formatDvCompact(step.dvMin, step.dvMax)}
                      </button>
                    </li>
                  ))}
                  <li className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={selected === 'total'}
                      data-step="total"
                      aria-label={`Total, ${formatDvCompact(plan.totalDvMin, plan.totalDvMax)} m/s`}
                      title={`Total (${formatDvCompact(plan.totalDvMin, plan.totalDvMax)} m/s)`}
                      onClick={(event) => {
                        onSelect('total');
                        reveal(event.currentTarget);
                      }}
                      className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-surface/90 pr-3.5 pl-3 font-digits text-sm font-bold whitespace-nowrap shadow-lg ring-1 ring-line backdrop-blur transition hover:bg-surface aria-pressed:bg-thrust-surface aria-pressed:ring-2 aria-pressed:ring-thrust"
                    >
                      <StepIcon kind="total" />
                      {formatDvCompact(plan.totalDvMin, plan.totalDvMax)}
                    </button>
                  </li>
                </ul>
              ) : (
                <p className="mx-4 w-fit rounded-full bg-surface/90 px-4 py-2 text-sm text-ink-soft shadow-lg ring-1 ring-line backdrop-blur md:mx-1">
                  Selecione origem e destino válidos para destacar a rota no
                  mapa.
                </p>
              )}
            </div>
          }
        />
      )}
    </Modal>
  );
}
