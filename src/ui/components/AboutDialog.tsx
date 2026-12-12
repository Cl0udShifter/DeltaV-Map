import { MapIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from './Logo';
import { Modal } from './Modal';

interface AboutDialogProps {
  open: boolean;
  onClose: () => void;
}

const CC_BY_NC_SA =
  'https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode';

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-ink"
    >
      {children}
    </a>
  );
}

export function AboutDialog({ open, onClose }: AboutDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Sobre o DeltaV Map"
      className="w-[min(42rem,calc(100%-2rem))]"
    >
      <div className="space-y-4 leading-relaxed [&_a]:link">
        <div className="flex items-center gap-3">
          <Logo className="size-10" />
          <div>
            <p className="font-bold text-ink">DeltaV Map</p>
            <p className="text-sm text-ink-soft">
              Planejador de Delta-v para Kerbal Space Program (Stock + OPM)
            </p>
          </div>
        </div>

        <p className="text-ink-soft">
          Escolha o corpo de origem e o destino da sua missão em{' '}
          <External href="https://www.kerbalspaceprogram.com">
            Kerbal Space Program
          </External>
          : a calculadora soma cada queima orbital, aplica regras de
          aerobraking, retorno e mudança de inclinação, e destaca o trajeto
          diretamente no mapa estilo metrô.
        </p>

        <section className="rounded-xl border border-line p-4">
          <h3 className="mb-2 flex items-center gap-2 font-bold">
            <MapIcon className="size-4" aria-hidden />
            Créditos do mapa e dados
          </h3>
          <div className="space-y-2 text-sm text-ink-soft">
            <p>
              Mapa visual e numérico derivado do{' '}
              <External href="https://github.com/Kowgan/ksp_cheat_sheets">
                KSP Cheat Sheets
              </External>{' '}
              por Kowgan (licença{' '}
              <External href={CC_BY_NC_SA}>CC BY-NC-SA 4.0</External>), com
              design de{' '}
              <External href="https://www.reddit.com/user/swashlebucky/">
                /u/swashlebucky
              </External>
              , números no vácuo por{' '}
              <External href="https://www.reddit.com/user/CuriousMetaphor/">
                /u/CuriousMetaphor
              </External>{' '}
              e conceito original de metrô por{' '}
              <External href="https://www.reddit.com/user/JellyCubes/">
                /u/JellyCubes
              </External>
              .
            </p>
            <p>
              Dados e ícones do{' '}
              <External href="https://github.com/Poodmund/Outer-Planets-Mod">
                Outer Planets Mod
              </External>{' '}
              e referência de interface inspirada em{' '}
              <External href="https://github.com/loicviennois/ksp-deltav-planner">
                KSP Delta-V Planner
              </External>{' '}
              por Loïc Viennois.
            </p>
          </div>
        </section>
      </div>
    </Modal>
  );
}
