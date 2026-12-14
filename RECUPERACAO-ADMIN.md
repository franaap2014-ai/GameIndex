# Recuperação pontual de senha do CREATOR
Base: GameIndex main 07f39fcdcfdf0ee0e9f8ca4d62ca4c77c2436b1d.

Em **Entrar → Recuperar senha de CREATOR**, informe o código recebido e escolha a nova senha. A antiga não é solicitada. Essa recuperação emergencial funciona uma única vez na conta do CREATOR titular: mesmo um código novo não reabre o fluxo após uso bem-sucedido. Não interfere em login normal, cargo, e-mail, dados da conta ou configuração 2FA. Ao trocar a senha, encerra as sessões anteriores e invalida desafios 2FA pendentes. A rota de redefinição para o admin foi aposentada, e a autorização anterior não é aceita.

## Ativação depois da publicação, com autorização
- O código não é emitido publicamente. Confirme o destinatário cadastrado para a conta que já é o CREATOR titular. O serviço verifica o ID do CREATOR titular, o cargo de CREATOR ativo e o e-mail cadastrado; nunca promova ou altere a conta para que passe nessa validação.
- Gere a chave com `newCreatorRecoveryCode()` de `src/security/creator-reset-code.mjs`. Entregue o código apenas ao titular pelo e-mail confirmado, sem publicar o código em chat, logs ou Git. Não gere até a entrega estar pronta.
- Configure somente o resumo criptográfico da chave em `GAMEINDEX_CREATOR_RESET_GRANT` no Render (JSON com `email`, `origin`, `digest` e `expiresAt` em Unix ms, até 30 minutos no futuro). Não ative a variável anterior. Não altere outras variáveis. A rota só pode alterar a senha após validação do código e do titular. Remova a autorização temporária depois. A chave é digitada no formulário, não aparece no endereço da página.
- Não envie nem peça senha em mensagem. O titular digita sua nova senha apenas na página do GameIndex.

## Verificação isolada
`node tests/owner-password-reset-http.mjs` e `node tests/owner-password-reset-ui.mjs`. As contas de teste são fictícias. O teste cobre CREATOR com papel legado USER, rejeição de ADMIN que não é o CREATOR, rejeição de conta suspensa, código inválido/expirado, troca simultânea, reuso inclusive com outra chave e manutenção de cargo e 2FA.
