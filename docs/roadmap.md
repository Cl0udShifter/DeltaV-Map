# Roadmap Pos-MVP (DeltaV Map)

Este backlog parte do principio de que o **Core inicial do MVP** (definido em `docs/core-contract.md`) e a primeira versao da interface (mapa SVG interativo a 144FPS, rotas livres entre quaisquer dois corpos, aerobraking em 3 niveis, lancamento/pouso/retorno, toggle OPM com realocacao de Eeloo, persistencia em `localStorage` + URL) ja estarao concluidos.

Marque cada item com `[x]` conforme for implementado.

---

## 1. Restante do Core fora do MVP

- [ ] **Rotas multi-parada (multi-hop / grand tour)**: permitir adicionar paradas intermediarias na mesma missao (ex: Kerbin -> Mun -> Minmus -> Kerbin ou turne pelas luas de Jool), encadeando `MissionPlan` por perna com controle individual de pouso e reabastecimento em cada parada.
- [ ] **Margem de seguranca configuravel**: adicionar fator percentual opcional de margem de seguranca no Core (ex: +10%, +15%, +20% ou valor customizado) aplicado por etapa ou no total final.
- [ ] **Selecao granular de ponto de partida e chegada**: alem de superficie vs orbita baixa, permitir escolher iniciar ou terminar em orbita eliptica de captura (SOI edge) ou orbita geoestacionaria (Keostationary), refletindo os 4 marcadores de `docs/map.png`.
- [ ] **Suporte a assistencia gravitacional (Gravity Assist / Slingshot)**: modelar descontos estimados de Delta-v para rotas conhecidas (ex: passagem por Tylo/Laythe para captura em Jool, ou Eve para Moho) como modificador opcional com aviso de complexidade.
- [ ] **Modo de transferencia direta vs transferencia com parada em orbita baixa do planeta pai**: ao viajar entre duas luas do mesmo sistema (ex: Laythe -> Pol ou Mun -> Minmus), oferecer opcao de transferencia pela borda da SOI sem circularizar em orbita baixa do planeta pai quando mais economico.
- [ ] **Calculo de reabastecimento (ISRU / Refuel Stop)**: permitir marcar uma parada como ponto de reabastecimento de combustivel, zerando o acumulador de Delta-v da nave a partir daquele ponto e exibindo o "maior tanque necessario" por trecho.
- [ ] **Suporte a mais pacotes de planetas (Planet Packs)**: estruturar o catalogo do Core em presets plugaveis para suportar futuramente JNSQ, RSS (Real Solar System), KSRSS e Galaxies Unbound sem alterar o motor de grafo.

---

## 2. Novas Funcionalidades e Modulos Nao Comentados

- [ ] **Painel interativo de Janelas de Transferencia (Transfer Windows)**: implementar os dois diagramas circulares de `docs/map.png` (ida a partir de Kerbin e volta para Kerbin) com angulos de fase e de ejecao animados conforme o corpo selecionado.
- [ ] **Calculadora de Foguete (Equacao de Tsiolkovsky / Staging)**: modulo complementar onde o jogador informa massa seca, massa de combustivel e Isp dos motores por estagio para validar se a nave cobre o Delta-v da missao calculada.
- [ ] **Indicador de TWR e atmosferas**: exibir gravidade superficial, pressao atmosferica, altitude da atmosfera e se motores a jato funcionam (`jetEnginePossible` de `docs/map.png`, ex: Kerbin, Laythe, Tekto) em um card tecnico do corpo selecionado.
- [ ] **Lista de missoes salvas e comparacao lado a lado**: permitir salvar planos nomeados (ex: "Sonda Duna", "Pouso tripulado Laythe") no `localStorage` e comparar duas configuracoes (ex: com vs sem aerobraking de captura) em tabela comparativa.
- [ ] **Exportacao e compartilhamento de plano de missao**: copiar resumo formatado em Markdown/texto para notas do jogador, exportar JSON do plano e gerar card de imagem PNG da rota para compartilhar.
- [ ] **Busca rapida de corpos celestes (Command Palette / `Ctrl+K`)**: atalho de teclado para selecionar origem, destino e alternar opcoes sem usar o mouse.
- [ ] **Modo de acessibilidade e daltonismo**: paletas alternativas para as linhas do mapa de metro (deuteranopia, protanopia, tritanopia) mantendo contraste alto e diferenciacao por padrao de traco.
- [ ] **Alternador de idioma (pt-BR / en-US)**: camada leve de i18n para permitir alternar entre Portugues e Ingles mantendo a terminologia fiel ao KSP.

---

## 3. Melhorias Tecnicas e de Performance sobre o MVP

- [ ] **Pipeline de animacao 100% adaptativo a `prefers-reduced-motion` e taxa de atualizacao**: garantir que todas as animacoes de fluxo no SVG respeitem acessibilidade e mantenham frame pacing estavel em monitores de 60Hz, 120Hz, 144Hz e 240Hz.
- [ ] **Virtualizacao e culling de elementos SVG durante zoom profundo**: evitar repaints desnecessarios em etiquetas fora da viewport atual durante pan/zoom rapido com mouse wheel ou pinch-to-zoom.
- [ ] **Gestos nativos de toque e trackpad (inercia e zoom focal)**: implementar pan com inercia fisica (spring/decay) e zoom centrado exatamente no ponto do cursor/dedos, usando exclusivamente `transform: matrix(...)` em camada promovida na GPU.
- [ ] **Testes End-to-End (Playwright) com regressao visual e orcamento de FPS**: adicionar suite automatizada que testa fluxos completos no navegador real (incluindo mobile e desktop), captura screenshots do mapa e valida ausencia de erros de console e layout shifts (CLS).
- [ ] **PWA offline-first (Service Worker)**: permitir instalar o DeltaV Map como app desktop/mobile e usar 100% offline enquanto joga KSP.
- [ ] **Auditoria automatizada de bundle e Lighthouse no CI**: incluir verificacao de tamanho maximo de bundle JS/CSS e score de performance no workflow do GitHub Actions antes do deploy no GitHub Pages.
- [ ] **Validacao de integridade do grafo por testes baseados em propriedades**: adicionar testes que garantem conectividade total da arvore, simetria de custos sem aerobraking, ausencia de ciclos acidentais e correspondencia exata dos totais acumulados com os numeros impressos em `docs/map.png`.

---

## 4. Ideias Futuras e Extras Relacionados ao Projeto

- [ ] **Simulador visual de trajetoria orbital simplificada**: pequena visualizacao interativa de transferencia de Hohmann entre as orbitas da origem e do destino acompanhando o passo selecionado no plano.
- [ ] **Checklist de engenharia pre-lancamento**: gerar automaticamente uma lista de checagem baseada no destino escolhido (ex: "Escudo termico recomendado para reentrada em Eve", "Paraquedas funcionam em Duna, mas exigem auxilio de motor no toque final", "Painel solar perde eficiencia em Sarnus/Urlum/Neidon, prefira RTG").
- [ ] **Integracao com arquivos `.craft` ou telemetria de mods (kOS / Telemachus)**: permitir arrastar um arquivo `.craft` do KSP para estimar se o foguete construido atinge o Delta-v da rota planejada.
- [ ] **Modo Desafio / Gerador de Missoes Aleatorias**: botao para sortear contratos estilo modo Carreira do KSP (ex: "Ir de Kerbin ate Bop com retorno sem aerocaptura") para inspirar novos voos.
- [ ] **Tema visual claro/escuro e modo "KSPedia Blueprint"**: alem do tema escuro fiel ao `docs/map.png` (Lights-out), oferecer tema blueprint tecnico de engenharia aeroespacial.
