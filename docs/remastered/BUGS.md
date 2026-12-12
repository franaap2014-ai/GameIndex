# Bugs corrigidos e pendências

Revisão independente de código e testes locais. CORRIGIDO identifica a alteração implementada, sem equivaler a aceite visual ou publicação.

| ID | Prioridade | Problema | Estado | Correção / evidência |
| --- | --- | --- | --- | --- |
| RB-01 | P1 | Busca móvel duplicada | CORRIGIDO | Módulo legado não injeta controles quando Rebirth está ativo. Teste integrado shell + mobile + Rebirth. |
| RB-02 | P2 | Altura móvel 72/64px divergente | CORRIGIDO | Variável, min-height, offsets e grid reconciliados. Revisão CSS + teste de contrato; renderização pendente. |
| RB-03 | P2 | Cabo preenchido como bloco | CORRIGIDO | Cor aplicada às bordas; background reservado ao plug. Revisão de geometria CSS; inspeção visual pendente. |
| RB-04 | P2 | Drawer sem nome acessível | CORRIGIDO | aria-label e foco inicial/restauração mantidos. Teste JSDOM. |
| RB-05 | P2 | Foco perdido ao trocar configurações | CORRIGIDO | Novo botão selecionado recupera o foco após render. Teste JSDOM. |
| RB-06 | P1 | Resposta Dexter antiga altera nova conversa | CORRIGIDO | Cancelamento invalida requisição e ignora conclusão obsoleta. 20 testes focados Dexter. |
| RB-07 | P1 | Contexto indevido entre conversas | CORRIGIDO | Contexto usa escopo do servidor e ID de conversa; respeita histórico. Teste de isolamento por conta e conversa. |
| RB-08 | P1 | Áudio antigo reassume seleção nova | CORRIGIDO | Epochs, descarte do adapter anterior e retry limitado. 14 testes musicais. |
| RB-09 | P2 | Mute/pausa perdidos em troca de faixa | CORRIGIDO | Intenção persistente, mute explícito separado e um controller. Testes de reload/contexto/visibilidade. |
| RB-10 | P2 | Preferência salva fora de ordem | CORRIGIDO | Fila serial de POSTs e aplicação após resposta. Teste com duas respostas controladas. |
| RB-11 | P2 | Home apresenta loading/números enganosos | CORRIGIDO | Vazio/erro explícito, contagens ausentes como traço e dados reais. Teste de resposta vazia e erro de stats. |
| RB-12 | P2 | Assets antigos em cache | CORRIGIDO | Referências de assets alterados usam rebirth1. Revisão dos HTMLs e contratos. |
| RB-13 | P2 | 19 suítes históricas falham na base | PENDENTE | Fixtures/assertions de versões anteriores ainda exigem manutenção. Falha reproduzida no commit base, detalhes em TEST_REPORT.md. |
| RB-14 | P1 | Homologação visual indisponível | BLOQUEADO | Código e testes DOM não substituem aceite de browser. Servidor local não alcançado; roteiro entregue. |
| RB-15 | P2 | LLM externo e audição sem validação real | BLOQUEADO | Fallback honesto e mídia real incluídos. Provider testado com fixtures; áudio medido sem audição. |
