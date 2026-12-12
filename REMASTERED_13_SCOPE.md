# GameIndex Rebirth — acompanhamento dos 13 pilares

Esta descrição substitui o protótipo Remastered inicial. Consulte `README_REBIRTH.md` e `docs/remastered/MASTER_SPEC.md`.

| Pilar | Estado | Implementação e pendência |
| --- | --- | --- |
| 01 — Menus e ferramentas | EM DESENVOLVIMENTO | Rail, comando, drawer e configurações reconstruídos; layouts de ferramentas adaptados. Alguns painéis especializados conservam sua estrutura funcional; revisar reconstrução profunda e todos os fluxos. |
| 02 — Menos cutscenes | IMPLEMENTADO | Entrada de jogo e apresentação do lobby são explícitas; movimento reduzido e Escape. Validar transições e fila de boas-vindas no navegador. |
| 03 — Cabeçalho único | IMPLEMENTADO | Busca antiga desabilitada em Rebirth; 72px desktop / 64px mobile; foco e drawer testados. Homologar as oito larguras em renderização real. |
| 04 — Música original | IMPLEMENTADO | Enter the Index: 160s, Ogg/MP3, um player, 14 testes e medições de áudio. Audição subjetiva, loop e autoplay em dispositivos reais. |
| 05 — Identidade própria | IMPLEMENTADO | Atlas com cores por FREE, PRO, TESTER, DEV RGB e CREATOR; claro/escuro. Aprovação artística e contraste visual em telas reais. |
| 06 — Imagens e enquadramento | IMPLEMENTADO | Papéis de capa/banner diferenciados; crop/fit manual preservado; lazy loading e fallback. Homologar edição e persistência visual com acervo real. |
| 07 — Cutscenes especiais | EM DESENVOLVIMENTO | Intro explícita; cabo muda da cor anterior para a nova; interrupção e movimento reduzido. Revisão artística dos templates especiais existentes e teste visual de timing. |
| 08 — Dexter funcional | IMPLEMENTADO | 20 testes: catálogo, fontes, aliases, contexto isolado, fila, cancelamento e modos reais. Provider generativo real não configurado; histórico da UI só da página atual. |
| 09 — Páginas de jogos | IMPLEMENTADO | Dossiê com hero, capa, fatos e tabs preservadas; entrada por ação; conteúdo manual mantido. Aceite visual das páginas/ecossistemas e conteúdos longos. |
| 10 — Personalização | IMPLEMENTADO | Temas, escala, densidade, música e acessibilidade; gravações serializadas e permissões do servidor. Testar recarga/login e traduções de todos os fluxos em dispositivos reais. |
| 11 — Desempenho | TESTADO | Camadas concorrentes retiradas da carga; medições HTTP e bytes locais; cancelamento e cache preservados. LCP, CLS, FPS e uso de recursos em produção não medidos. |
| 12 — Lobby novo | IMPLEMENTADO | Composição editorial nova, catálogo e favoritos reais, erro/empty states sem números fictícios. Homologação visual e personalização com contas de teste. |
| 13 — Qualidade completa | BLOQUEADO | 43 testes focados; 8 gates finais passaram; 19 falhas históricas reproduzidas na base. Navegador não alcançou o servidor local; aceite visual, audição e modelo real pendentes. |

O status APROVADO depende de aceite, não apenas de código ou teste de fixture. Produção permanece inalterada. Não há novo schema ou dados privados nos pacotes.
