# Protótipos e homologação visual

## Conceitos disponíveis

- MagicPath, Atlas interativo: https://designs.magicpath.ai/v1/calm-year-2957
- Canva, apresentação de direção visual: https://canva.link/4s2zrms8kl9k1i3
- `prototypes/ProjectRebirthAtlasInterface.tsx`: fonte do conceito MagicPath, independente da aplicação vanilla. Não requer adicionar React ao runtime GameIndex.
- `prototypes/canva-concept-cover.png`: capa conceitual, não captura da aplicação.

As duas peças exploram identidade e composição. Elas não comprovam banco, autenticação, responsividade do código entregue ou funcionamento do Dexter. A implementação Atlas usa os endpoints e componentes reais do projeto.

## Capturas da aplicação

Nenhuma captura da nova aplicação foi produzida. Chrome e o navegador disponível não alcançaram o servidor local de desenvolvimento. JSDOM verificou estrutura e comportamento de DOM, mas não renderização visual. Esse impedimento permanece registrado como **BLOQUEADO** para homologação real.

## Roteiro de aceite

Validar 1920, 1440, 1366, 1280, 1024, 768, 390 e 320px. Em cada largura: uma única barra; nenhum overflow horizontal de página; busca e drawer operáveis por teclado; textos sem corte; foco visível; tabelas com scroll local. Verificar zoom de 200%, temas claro/escuro e movimento reduzido.

Percorrer lobby, biblioteca, busca, jogo, Dexter, configurações, perfil, social, Creator Studio, Showcase, admin, Universe Builder, Image Manager, Music Manager, Cinematic Editor/Test Lab, Update Log e ferramentas. Algumas ferramentas preservam a estrutura funcional anterior com nova apresentação; a reconstrução profunda de cada fluxo ainda requer revisão.

Usar contas de teste FREE, PRO, TESTER, DEV e CREATOR. Confirmar capacidades pelo backend e tentativa de acesso direto às rotas proibidas. Não promover contas reais para fazer esse teste. Verificar preferências após reload e novo login, crop/fit manual após editar, histórico conforme consentimento, upload válido/inválido e estados offline.

Ouvir a trilha inteira e a volta do loop em pelo menos Chrome desktop e um dispositivo móvel. Testar pausa/mute persistentes, autoplay bloqueado, mudança de jogo, troca de aba e ausência de áudio simultâneo.

O modelo externo opcional precisa de avaliação própria com credencial e orçamento autorizados: respostas com fonte, recusa por evidência insuficiente, prompt injection em fonte, cancelamento, timeout, isolamento e erro do provider. Nenhum fixture deve ser apresentado como demonstração de modelo real.
