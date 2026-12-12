# GameIndex Rebirth

Atualização de desenvolvimento de 11/12/2026. Nova interface Atlas, lobby baseado no catálogo real, Dexter com recuperação de fontes e contexto isolado, trilha local original e controles de navegação, preferências e áudio consolidados.

**Entrega de código para revisão. Não publicada em produção e sem aprovação visual final.** Os 13 pilares têm acompanhamento em `docs/remastered/QUALITY.json`. A reconstrução profunda de alguns painéis especializados permanece parcial; não se declara que todos os pilares foram aprovados.

## Usar o pacote correto

- `GameIndex_Remastered_UPDATE_ONLY.zip`: arquivos novos e modificados desde o commit de produção `1a7268601e327c17eab56cee8d7128c28b49ed3a`.
- `GameIndex_Remastered_FULL.zip`: árvore completa de código, sem dependências instaladas, credenciais ou banco privado.
- `PACKAGE_MANIFEST.json`: commit base/alvo, arquivos alterados, hashes e remoções. A ausência de remoções aparece como `deleted: []`.

O identificador de compatibilidade do pacote continua `0.992.0`, o contrato de runtime I3 e o schema **47**. Rebirth é o nome desta atualização da interface e dos sistemas; não há nova migração de banco. READMEs de versões anteriores são históricos. As instruções deste arquivo e de `docs/remastered/UPGRADE.md` prevalecem para este pacote.

## Executar

Requer Node.js 22.13 ou superior. Os testes de áudio também requerem FFmpeg/FFprobe; a aplicação usa os arquivos de áudio já incluídos e não precisa de FFmpeg em produção.

```sh
npm ci
npm run check
npm run test:rebirth
npm run test:0992i3
npm run test:0992
npm run smoke
npm start
```

Use uma configuração de desenvolvimento e dados isolados para testes. Preserve as variáveis de produção, uploads e snapshots existentes. Não copie segredos para o código ou para o navegador.

## O que mudou

- Cabeçalho único, navegação lateral, busca por comando, drawer acessível e layouts adaptados à finalidade de biblioteca, Dexter, configurações e ferramentas.
- Lobby editorial com jogos e favoritos reais; estados vazios e erros explícitos, sem rankings ou contagens inventadas.
- Entrada cinematográfica sob ação explícita; transição de tema com cor anterior/nova, interrupção e movimento reduzido.
- Música original de 2min40s em Ogg e MP3 no player existente. Trilhas de jogos, pausa, volume e silêncio preservados.
- Dexter distingue catálogo, conhecimento, ajuda do produto, saída generativa validada e indisponibilidade. Cancelamento/retry não aceitam respostas obsoletas.
- Preferências aplicadas imediatamente, gravações serializadas, permissões verificadas pelo backend.
- Remaster visual anterior e sintetizador concorrente removidos da carga ativa; contratos funcionais anteriores preservados.

## Documentação

| Arquivo | Conteúdo |
| --- | --- |
| `docs/remastered/CHANGELOG.md` | Mudanças e correções |
| `docs/remastered/UPGRADE.md` | Aplicação do UPDATE ONLY |
| `docs/remastered/CONFIGURATION.md` | Configuração segura e modelo opcional |
| `docs/remastered/DEXTER.md` | Modos reais, limites e testes |
| `docs/remastered/MUSIC.md` | Composição, player e medições |
| `docs/remastered/INFRASTRUCTURE.md` | Auditoria de Render e Neon |
| `docs/remastered/TEST_REPORT.md` | Resultados e limites da validação |
| `docs/remastered/BUGS.md` | Correções e pendências |
| `docs/remastered/ROLLBACK.md` | Recuperação da versão anterior |
| `docs/remastered/VISUAL_REVIEW.md` | Protótipos e roteiro de homologação |
| `docs/remastered/MASTER_SPEC.md` | Especificação original |

## Limites da entrega

O navegador disponível não alcançou a aplicação local. Não há capturas reais da nova interface nem medição de LCP/CLS/FPS. A audição em dispositivos reais, os oito tamanhos exigidos e os fluxos completos autenticados por classificação ainda precisam de homologação. O provider generativo foi validado com fixtures, sem modelo externo real configurado ou consumo pago. Os protótipos Canva/MagicPath são conceitos, não evidência de funcionamento da aplicação.

Branch: `feature/gameindex-remastered-13-pillars`. PR em rascunho: https://github.com/franaap2014-ai/GameIndex/pull/5.
