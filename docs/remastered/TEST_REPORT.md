# Relatório de testes Rebirth

Executados em 11/12/2026, com dados isolados e sem escrita em produção. Pacote consolidado em 12/12/2026.

## Gates finais

**8 comandos concluídos com sucesso; 43 casos focados** (UI 9, Dexter 20, música 14). A análise de sintaxe passou em 389 arquivos JS/MJS. JSDOM testa DOM, não renderiza o layout.

| Comando | Resultado | Tempo local (s) |
| --- | --- | ---: |
| npm run check | PASS | 21.26 |
| npm run test:rebirth | PASS | 3.66 |
| npm run test:remaster093 | PASS | 0.18 |
| npm run test:0992i3 | PASS | 5.72 |
| npm run test:0992 | PASS | 5.97 |
| npm run test:09915hf1 | PASS | 0.18 |
| npm run test:i2 | PASS | 4.92 |
| npm run smoke | PASS | 5.64 |

As suites I3 e delivery cobrem permissões, acesso direto a APIs, login/relogin, conteúdo manual, edição Aprimorar e contratos de persistência locais. Os testes novos cobrem fontes/contexto, cancelamento, transporte de provider, controles de áudio, foco, mobile integrado e estados de home. Fixtures de provider não representam chamadas reais a um modelo externo.

Em 12/12, a revisão do seletor CSS móvel foi incorporada e os 9 testes de UI passaram novamente. O relatório HTTP/bytes foi atualizado; os demais gates não foram repetidos por essa mudança de CSS.

## Varredura histórica

Foram executadas 30 suítes: 8 passaram inicialmente e 22 falharam. Três expectativas foram atualizadas para os contratos novos (asset rebirth1, hook visual consolidado e música original real) e passaram na rodada final. As outras **19 também falham na base limpa** `1a7268601e327c17eab56cee8d7128c28b49ed3a`. Não foram ocultadas nem classificadas como aprovadas. O fato de falharem na base não prova ausência de outros defeitos.

| Suíte histórica | Estado na atualização e na base |
| --- | --- |
| test:hf2 | FAIL / FAIL |
| test:0987 | FAIL / FAIL |
| test:09875 | FAIL / FAIL |
| test:hf1 | FAIL / FAIL |
| test:hf1.1 | FAIL / FAIL |
| test:099 | FAIL / FAIL |
| test:099i1 | FAIL / FAIL |
| test:099i2 | FAIL / FAIL |
| test:099i3 | FAIL / FAIL |
| test:099i4 | FAIL / FAIL |
| test:099i5 | FAIL / FAIL |
| test:099i6 | FAIL / FAIL |
| test:099i6hf2 | FAIL / FAIL |
| test:0991 | FAIL / FAIL |
| test:0991hf1 | FAIL / FAIL |
| test:0991i1 | FAIL / FAIL |
| test:0991i1hf1 | FAIL / FAIL |
| test:0991i1hf2 | FAIL / FAIL |
| test:hf3 | FAIL / FAIL |

Os primeiros erros incluem nomes/versões antigas de pacote e release, schema44, expectativa anterior de slots de imagem, assinaturas literais de handlers e stubs DOM incompletos. Uma fixture separada do Dexter schema26 também falha antes do pipeline por coluna visibility ausente. A manutenção desses testes históricos permanece pendente. `TEST_RESULTS.json` conserva as rodadas e tempos; os testes são reproduzíveis pelo código entregue.

## Desempenho observado

Amostras HTTP locais em SQLite isolado, cinco por rota; resultados detalhados em `PERFORMANCE.json`. Startup observado: 4804 ms. Bundle da camada remaster: 73758 bytes na revisão de desenvolvimento anterior e 45539 bytes nesta medição. A comparação considera as camadas remaster, não todo o site. Range de áudio: 206 / 4096 bytes.

Não foram medidos LCP, CLS, FPS, memória em dispositivos, latência de produção ou qualidade subjetiva da música.

## Limites de aceite

- Browser não alcançou o servidor local; oito larguras, screenshots e fluxos visuais completos: BLOQUEADO.
- Audição em navegador e dispositivos: pendente.
- Provider generativo real: não configurado/testado.
- Alguns painéis especializados e templates cinematográficos conservam estrutura anterior; reconstrução profunda parcial.
- Tradução integral de todos os textos e fluxos não certificada.
- Render/Neon foram auditados somente por leitura; sem deploy, migração ou teste destrutivo.

Nenhum dos 13 pilares está marcado APROVADO. A planilha e `QUALITY.json` distinguem implementação, teste local e homologação pendente.
