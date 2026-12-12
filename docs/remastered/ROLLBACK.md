# Recuperação da versão anterior

Não há migração nova nesta atualização. A recuperação do código não requer apagar ou recriar o banco.

1. Interrompa a promoção da branch se a homologação falhar. A produção permanece na versão anterior enquanto não houver merge/deploy.
2. Se Rebirth tiver sido publicado posteriormente, selecione o deploy/código anterior verificado no Render ou restaure uma cópia do commit `1a7268601e327c17eab56cee8d7128c28b49ed3a`, conforme a versão vigente antes da promoção.
3. Preserve as mesmas variáveis, conexão Neon, uploads e dados. Não use `reset --hard` em uma cópia com alterações independentes sem guardá-las.
4. Execute instalação de dependências da versão restaurada e seus gates atuais. Verifique login, biblioteca, um jogo, preferências, imagens, música e disponibilidade do snapshot.
5. Para problema restrito à trilha original, `GAMEINDEX_ORIGINAL_HOME_MUSIC=0` retorna à configuração musical anterior sem alterar registros.
6. Restauração de snapshot só é necessária se houver evidência de dano de dados. Exige backup do estado atual e escolha explícita do snapshot; este pacote não executa essa operação.

Snapshots locais de teste e fixtures não devem ser enviados à produção. Prefira rollback de código sobre o mesmo schema 47. Não há promessa de compatibilidade de código histórico com versões de schema anteriores a 47.
