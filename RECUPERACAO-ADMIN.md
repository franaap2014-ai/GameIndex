# Recuperação pontual do admin principal
Base: GameIndex main 877cc700903fc08859fb2ebde8ce5e08da369d1f.

Este pacote não altera o site publicado. A rota `/redefinir-admin` fica fechada se não houver autorização temporária válida em `GAMEINDEX_OWNER_RESET_GRANT`. Não é um botão público para todos os usuários. Não há disparo automático de e-mail, conta duplicada, alteração de cargo ou desativação da verificação em duas etapas.

## Ativação posterior, apenas com autorização

1. Confira o commit atual do GameIndex e publique o patch sem autorização ativa. Verifique que a página retorna 404 por padrão.
2. Confirme em canal seguro o endereço cadastrado para o admin principal. Somente o ID já registrado como admin principal e com esse endereço é elegível. Não faça mudança de cargo, endereço ou titularidade para ganhar elegibilidade.
3. Gere um token novo de 32 bytes aleatórios codificados em base64url. No Render, coloque apenas a configuração temporária como JSON em `GAMEINDEX_OWNER_RESET_GRANT`: campos `email` (cadastro confirmado), `origin` (origem exata do GameIndex), `digest` (SHA-256 hexadecimal do token) e `expiresAt` (Unix em milissegundos, até 30 minutos no futuro). Nunca grave o token bruto em configuração, log, Git, anexo ou chat.
4. Entregue o link diretamente ao e-mail confirmado, após aprovação do envio. O formato é `<origem>/redefinir-admin#t=<token>`. Use envio direto, sem rastreamento de cliques ou redirecionamento. O destinatário escolhe a nova senha no GameIndex, não precisa repassá-la. O fragmento é removido do endereço pela página e o token é enviado somente ao próprio GameIndex ao salvar.
5. Depois de a senha ser trocada, verifique login pelo próprio titular e a sincronização do deploy. Remova a autorização temporária do Render. O uso revoga sessões e desafios 2FA pendentes do titular, mas preserva a proteção 2FA existente. Nada dessa operação conserta eventual falha separada na entrega de códigos de 2FA.

E-mail sugerido (rascunho; não enviado):
Assunto: Redefinição de senha do GameIndex
“Use o link abaixo para escolher uma nova senha de admin no GameIndex. O link é de uso único e expira no horário informado. Se não pediu a redefinição, não abra o link.”
Inclua apenas no envio aprovado o link completo e seu horário real de validade.

## Testes sem produção

Com Node 22.13+ e dependências instaladas:
- `node tests/owner-password-reset-http.mjs`
- `node tests/owner-password-reset-ui.mjs`
- `npm run check`
- `npm run test:rebirth`

O teste HTTP usa dados fictícios em SQLite temporário e confirma expiração, aprovação de origem, bloqueio a outro administrador, uso único inclusive com submissões concorrentes e revogação de sessões e desafios sem remover a proteção 2FA. O teste de interface valida a remoção do fragmento, a confirmação da senha e o envio sem cookies. Não houve teste de e-mail real, publicação ou alterações na conta de produção.
