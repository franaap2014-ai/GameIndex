# GameIndex — Animation PATH

Acesse /animation-path.html ou o link Animation PATH na home/menu. O laboratório é público.
O mapa tem oito famílias: Boas-vindas, Pro, Tester, Dev, Creator, Troca de tema,
Entrada em jogo e Apresentação Rebirth. O painel de trajetória inclui play/pausa,
reinício, velocidade e controle quadro a quadro. A opção “Ver cinemática” usa
o mesmo renderizador das apresentações do site. A prévia é cancelável e não
altera tema, permissões, preferências nem histórico da conta.

## O que mudou

- Novo tratamento visual das cinco apresentações de conta, troca de tema,
  entrada padrão de jogos e abertura Rebirth. O jogo não bloqueia a navegação
  normal: sua apresentação continua explícita.
- Transições de menu, busca, cards e estado de carregamento receberam tempos
  curtos e feedback sem reposicionamento de layout.
- Os projetos customizados do Editor conservam seus quadros-chave. O player
  evita ordenar os quadros ou reescrever propriedades inalteradas a cada frame.
- O laboratório começa pausado, para de avançar ao sair da aba e respeita
  movimento reduzido do sistema ou do GameIndex.

Aplicação do guia fornecido web-animation-skills: SVG de trajetória com amostragem
fora do loop, transformações/opacidade, feedback de 100–250 ms e redução de
movimento em camadas. Sem incluir ou executar scripts do ZIP; sem CDN nova.

## Validação

    node tests/animation-path-runtime.mjs
    npm run test:rebirth
    npm run smoke

Sem migração de dados ou mudanças nas permissões do Editor.
