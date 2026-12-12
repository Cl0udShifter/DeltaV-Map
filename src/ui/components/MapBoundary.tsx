import { AlertCircle, Loader2, RotateCcw } from 'lucide-react';
import { Component, type ErrorInfo, type ReactNode } from 'react';

export function MapLoadingFallback() {
  return (
    <output
      aria-live="polite"
      className="flex aspect-4/3 flex-col items-center justify-center gap-2.5 rounded-2xl border border-line/60 bg-surface/60 text-sm text-ink-soft"
    >
      <Loader2
        aria-hidden
        className="size-6 animate-spin text-thrust-text motion-reduce:animate-none"
      />
      <span>Carregando mapa orbital...</span>
    </output>
  );
}

interface MapErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string | boolean;
}

interface MapErrorBoundaryState {
  error: Error | null;
}

export class MapErrorBoundary extends Component<
  MapErrorBoundaryProps,
  MapErrorBoundaryState
> {
  override state: MapErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): MapErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Error is rendered in fallback UI with retry action.
  }

  override componentDidUpdate(prevProps: MapErrorBoundaryProps): void {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  override render(): ReactNode {
    if (this.state.error) {
      return (
        <div
          role="alert"
          className="flex aspect-4/3 flex-col items-center justify-center gap-3 rounded-2xl border border-danger/40 bg-danger-surface p-6 text-center text-sm"
        >
          <AlertCircle aria-hidden className="size-7 text-danger" />
          <div className="space-y-1">
            <p className="font-semibold text-ink">
              Não foi possível carregar o mapa SVG
            </p>
            <p className="text-ink-soft">{this.state.error.message}</p>
          </div>
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-thrust"
          >
            <RotateCcw aria-hidden className="size-3.5" />
            Tentar novamente
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
