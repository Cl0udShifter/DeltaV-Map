import { Moon, Sun } from 'lucide-react';
import { toggleTheme, useTheme } from '../lib/theme';

export function ThemeToggle() {
  const theme = useTheme();
  const Icon = theme === 'dark' ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={
        theme === 'dark'
          ? 'Alternar para tema claro'
          : 'Alternar para tema escuro'
      }
      title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
      className="grid size-8 cursor-pointer place-items-center rounded-lg text-ink-soft transition hover:bg-tint hover:text-ink active:scale-90 sm:size-9"
    >
      <Icon key={theme} className="size-5 animate-pop" aria-hidden />
    </button>
  );
}
