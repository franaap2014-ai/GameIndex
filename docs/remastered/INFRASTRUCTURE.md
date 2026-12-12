# Infraestrutura

Auditoria somente leitura realizada durante o trabalho de 10–11/12/2026. As observações abaixo não são uma garantia contínua de saúde do serviço.

| Serviço | Observação |
| --- | --- |
| Render | Serviço GameIndex, plano free, workspace My Workspace |
| Deploy observado | Commit `1a7268601e327c17eab56cee8d7128c28b49ed3a`, publicado em 01/11/2026 |
| Deploy automático | Segue `main`; previews desabilitados |
| Build/start | Build via yarn; start via `npm run start` |
| Logs consultados | Consulta recente de erros retornou vazia |
| Neon | Projeto `small-silence-16701159`, plano free_v3 |
| Persistência | `runtime_snapshots` e `runtime_snapshot_chunks`; schema 47 |
| Snapshot observado | Completo, 16 blocos, 16.093.184 bytes, finalizado em 01/11/2026 às 16:56:02.643 UTC |

Foram consultados somente nomes de variáveis no Render e metadados de persistência. Nenhum valor secreto ou registro privado de usuário foi incluído na auditoria. Entre os nomes observados havia a conexão do banco, opções de snapshot e setup; não havia nomes de credenciais de provider Dexter.

## Alterações desta entrega

Nenhuma escrita no banco de produção, alteração de plano, criação de serviço pago, mudança de variáveis, migração ou deploy. A branch de desenvolvimento e seus arquivos de CI são a área de publicação do código. Merge em `main` poderia acionar produção e não faz parte desta entrega.

A arquitetura existente de uma instância SQLite com snapshots assíncronos no Neon foi preservada. Não se afirma durabilidade síncrona a cada requisição. Não foi executado teste destrutivo de recuperação no ambiente real. A suíte local exercita persistência em ambiente temporário.
