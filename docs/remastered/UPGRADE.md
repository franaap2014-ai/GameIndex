# Guia de atualização

O UPDATE ONLY é cumulativo desde **`1a7268601e327c17eab56cee8d7128c28b49ed3a`**, base de produção observada na auditoria. Não é um patch genérico para qualquer versão. Consulte `PACKAGE_MANIFEST.json` para o commit alvo exato.

1. Guarde uma cópia do código atual e confirme um snapshot durável completo. Preserve `.env`, variáveis da hospedagem, diretório de dados e uploads. O ZIP não contém esses dados.
2. Abra uma cópia de desenvolvimento da base indicada. Se houver modificações locais, compare e integre os arquivos individualmente; não sobrescreva trabalho independente.
3. Extraia o UPDATE ONLY na raiz dessa cópia, mantendo `public/`, `src/`, `scripts/` e as demais pastas. Aplique apenas as remoções listadas em `DELETED_FILES.txt`, se o arquivo existir. A lista também está no manifest.
4. Execute `npm ci`, `npm run check`, `npm run test:rebirth`, `npm run test:remaster093`, `npm run test:0992i3`, `npm run test:0992` e `npm run smoke`. Instale FFmpeg/FFprobe no ambiente de QA para a verificação de áudio.
5. Faça a homologação descrita em `VISUAL_REVIEW.md`, usando dados e contas de teste. O código não muda classificações de usuários.
6. Revise o PR de desenvolvimento. Publicação final, merge em `main` e deploy são uma etapa separada, após aceitação. O serviço Render observado faz auto-deploy de `main`.

Para instalação nova, use o FULL, configure as variáveis no servidor e siga `README_REBIRTH.md`. A aplicação continua usando SQLite em runtime e snapshots Neon quando configurados. Use uma única instância escritora.

## Prova do pacote incremental

`python3 scripts/package-remastered.py` lê somente arquivos commitados, exclui segredos e dados privados conhecidos, gera os dois ZIPs e verifica CRC, bytes e hashes. A árvore base com arquivos alterados e remoções aplicados precisa ser idêntica à árvore FULL. O resultado fica em `PACKAGE_VERIFICATION.json`.

Esse teste prova a composição do pacote, não substitui a homologação de interface, dados reais ou deploy. Os manifests informam `productionApproved: false` deliberadamente.
