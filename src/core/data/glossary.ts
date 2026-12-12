import type { GlossaryEntry, GlossarySection } from '../types';

const GLOSSARY_SECTIONS: readonly GlossarySection[] = [
  {
    category: 'planner_options',
    titlePtBr: 'Opções da Calculadora',
    entries: [
      {
        id: 'aerobraking',
        category: 'planner_options',
        titlePtBr: 'Aerobraking',
        iconId: 'aerobraking',
        descriptionPtBr:
          'Usa o atrito da atmosfera do planeta ou lua para frear a nave sem gastar combustível dos motores.',
        subItems: [
          {
            id: 'aerobraking_landing',
            titlePtBr: 'Pouso',
            iconId: 'aerobraking_landing',
            descriptionPtBr:
              'Usa a atmosfera (e paraquedas) para frear na descida até o solo, zerando o Delta-v de pouso.',
          },
          {
            id: 'aerobraking_capture',
            titlePtBr: '+ Captura',
            iconId: 'aerobraking_capture',
            descriptionPtBr:
              'Além do pouso, mergulha de raspão na atmosfera ao chegar de outro corpo para entrar em órbita sem queimar combustível.',
          },
        ],
      },
      {
        id: 'launch',
        category: 'planner_options',
        titlePtBr: 'Decolagem',
        iconId: 'launch',
        descriptionPtBr:
          'Inclui o Delta-v para sair da superfície do corpo de origem até a órbita baixa. Desmarque se sua nave já estiver em órbita.',
      },
      {
        id: 'landing',
        category: 'planner_options',
        titlePtBr: 'Pouso',
        iconId: 'landing',
        descriptionPtBr:
          'Inclui o Delta-v para descer da órbita baixa e pousar na superfície do destino. Não se aplica a gigantes gasosos.',
      },
      {
        id: 'return',
        category: 'planner_options',
        titlePtBr: 'Retorno',
        iconId: 'return',
        descriptionPtBr:
          'Calcula também toda a viagem de volta do destino até a origem, incluindo decolagem do destino e pouso na origem quando ativos.',
      },
    ],
  },
  {
    category: 'map_symbols',
    titlePtBr: 'Símbolos do Mapa',
    entries: [
      {
        id: 'plane_change',
        category: 'map_symbols',
        titlePtBr: 'Mudança máx. de plano Δv',
        iconId: 'plane_change',
        descriptionPtBr:
          'Delta-v extra no pior caso para alinhar a inclinação da sua órbita com a órbita inclinada do destino.',
      },
      {
        id: 'intercept',
        category: 'map_symbols',
        titlePtBr: 'Interceptação',
        iconId: 'intercept',
        descriptionPtBr:
          'Ponto em que a trajetória da nave entra na esfera de influência (SOI) do destino, sem ainda entrar em órbita fechada.',
      },
      {
        id: 'elliptical_soi',
        category: 'map_symbols',
        titlePtBr: 'Órbita elíptica até borda da SOI',
        iconId: 'elliptical_soi',
        descriptionPtBr:
          'Órbita bem alongada com periastro baixo e apoastro na borda da SOI. É o ponto ideal para capturar ou escapar gastando menos.',
      },
      {
        id: 'low_orbit',
        category: 'map_symbols',
        titlePtBr: 'Órbita baixa',
        iconId: 'low_orbit',
        descriptionPtBr:
          'Órbita circular estável cerca de 10 km acima da atmosfera ou do relevo mais alto do corpo celeste.',
      },
      {
        id: 'jet_engine',
        category: 'map_symbols',
        titlePtBr: 'Motores a jato possíveis',
        iconId: 'jet_engine',
        descriptionPtBr:
          'Indica atmosfera com oxigênio (Kerbin e Laythe), permitindo usar motores a jato eficientes durante o voo atmosférico.',
      },
    ],
  },
  {
    category: 'comms',
    titlePtBr: 'Comunicação e Antenas',
    entries: [
      {
        id: 'relay_antenna',
        category: 'comms',
        titlePtBr: 'Antena de Retransmissão (L / C)',
        iconId: 'relay_antenna',
        descriptionPtBr:
          'Mostra o alcance mínimo de comunicação até Kerbin. L é o Nível da Estação de Rastreio (1 a 3) e C é a Classe da antena necessária (0 a 5). Ex.: L2C4 exige Estação nível 2 com antena classe 4.',
      },
    ],
  },
];

const ALL_ENTRIES: readonly GlossaryEntry[] = GLOSSARY_SECTIONS.flatMap(
  (section) => section.entries,
);

export function getGlossarySections(): readonly GlossarySection[] {
  return GLOSSARY_SECTIONS;
}

export function listGlossaryEntries(): readonly GlossaryEntry[] {
  return ALL_ENTRIES;
}
