import { Modal } from './Modal';

const NOTES = [
  'Órbitas baixas ficam 10 km acima da atmosfera ou de obstáculos do terreno.',
  'Todos os valores são em Delta-v no vácuo, em m/s.',
  'Quando uma faixa é exibida (mín - máx), o valor menor não inclui mudança de plano orbital e o maior inclui a mudança máxima de inclinação (e excentricidade, como em Plock).',
  'Os valores de subida atmosférica são típicos: lançamentos mais ou menos eficientes dependem do perfil de subida, TWR e aerodinâmica.',
  'Os tempos médios de voo baseiam-se em 10 anos de janelas simuladas no Launch Window Planner de AlexMoon a partir do dia 1.',
  'Com o Outer Planets Mod ativo, Eeloo é realocado como lua de Sarnus, atualizando os custos orbitais automaticamente.',
];

interface NotesDialogProps {
  open: boolean;
  onClose: () => void;
}

export function NotesDialog({ open, onClose }: NotesDialogProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Como ler os números"
      className="w-[min(36rem,calc(100%-2rem))]"
    >
      <ul className="list-disc space-y-2 pl-5 leading-relaxed text-ink-soft marker:text-thrust">
        {NOTES.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
    </Modal>
  );
}
