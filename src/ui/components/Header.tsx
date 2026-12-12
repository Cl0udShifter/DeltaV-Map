import { Info } from 'lucide-react';
import { useState } from 'react';
import { AboutDialog } from './AboutDialog';
import { GitHubIcon } from './GitHubIcon';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';

const REPO_URL = 'https://github.com/Cl0udShifter/DeltaV-Map';

const iconButton =
  'grid size-8 sm:size-9 cursor-pointer place-items-center rounded-lg text-ink-soft transition hover:bg-tint hover:text-ink active:scale-90';

export function Header({ onReset }: { onReset?: () => void }) {
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-(--shell-width) items-center justify-between gap-2 px-4 lg:px-6">
        <button
          type="button"
          onClick={onReset}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg text-left"
        >
          <Logo />
          <span className="text-base font-semibold tracking-tight whitespace-nowrap sm:text-lg">
            KSP <span className="hidden sm:inline">Delta-v</span>
            <span className="sm:hidden">Δv</span> Map
          </span>
        </button>

        <nav
          aria-label="Navegação principal"
          className="flex items-center sm:gap-1"
        >
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Repositório no GitHub"
            title="GitHub"
            className={iconButton}
          >
            <GitHubIcon className="size-5" />
          </a>
          <button
            type="button"
            onClick={() => setAboutOpen(true)}
            aria-label="Sobre"
            title="Sobre"
            className={iconButton}
          >
            <Info className="size-5" aria-hidden />
          </button>
          <ThemeToggle />
        </nav>
      </div>

      <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </header>
  );
}
