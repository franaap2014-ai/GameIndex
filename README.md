# GameIndex Rebirth — entrega de desenvolvimento

Leia **[README_REBIRTH.md](README_REBIRTH.md)** e **[docs/remastered/UPGRADE.md](docs/remastered/UPGRADE.md)** para esta atualização. Código consolidado em 12/12/2026, schema47 preservado, sem deploy. As instruções Rebirth prevalecem sobre os registros históricos abaixo.

---

# Atualização vigente: 0.992 I2

Pacote cumulativo sobre **0.992 I1**: inclui todos os arquivos do UPDATE ONLY I1, com as versões atualizadas, e as correções de tráfego e persistência. Versão pública **0.992**, release interna **0.992 I2**, schema **47**. Leia `UPDATE_ONLY_README_0.992_I2.md` e `BUG_FIX_REPORT_0.992_I2.md`; estas instruções prevalecem sobre todos os READMEs históricos abaixo. O hotfix I1 HF1 já está incorporado; não é necessário aplicá-lo separadamente.

---

# Atualização vigente: 0.992 I1 HF1

Hotfix de tráfego: snapshots compactados com reaproveitamento de blocos e compressão HTTP de arquivos estáticos. Versão pública **0.992**, schema **47**. Leia `UPDATE_ONLY_README_0.992_I1_HF1.md` e `BANDWIDTH_REPORT_0.992_I1_HF1.md`; estas instruções prevalecem sobre o histórico abaixo. A suspensão por limite já consumido no Render requer resolução no painel.

---

# Atualização vigente: 0.992 I1

Versão pública **0.992**, schema **47**. Leia `UPDATE_ONLY_README_0.992_I1.md` e `BUG_FIX_REPORT_0.992_I1.md`. Estas instruções prevalecem sobre todo o histórico abaixo. Base: GameIndex 0.992. Correções de estabilidade, interface e Dexter; sem migração manual no Neon.

---

# Atualização vigente: 0.9915 I2

Mobile, continuidade de música, boas-vindas por sessão e retomada do Universe Builder. Release interna `BETA_0_9915_I2_MOBILE`, versão pública 0.9915 e schema 47 mantidos. Aplique o UPDATE ONLY sobre **0.9915 I1 HF3**.

Leia `UPDATE_ONLY_README_0.9915_I2.md` e `BUG_FIX_REPORT_0.9915_I2.md`. Estas instruções prevalecem sobre o histórico abaixo. Validação adicional: `npm run test:i2`. Não há alteração manual no Neon.

---

# Atualização vigente: 0.9915 I1 HF3

Correção de navegação e recuperação do Universe Builder após o HF2. Schema 47 mantido. A release interna vigente é `BETA_0_9915_I1_HF3_BUILDER`. Consulte `UPDATE_ONLY_README_0.9915_I1_HF3.md` e `BUG_FIX_REPORT_0.9915_I1_HF3.md`; estas instruções prevalecem sobre identificadores do histórico abaixo. Execute também `npm run test:hf3`.

# GameIndex Beta 0.9915 — I1 HF2

Atualização de auditoria e confiabilidade de 23/09/2026. Versão pública **0.9915**, pacote **0.9915.0**, release interna `BETA_0_9915_I1_HF2_AUDIT`, schema **47**.

Este README e `UPDATE_ONLY_README_0.9915_I1_HF2.md` substituem instruções conflitantes de releases anteriores. Os READMEs históricos continuam como registro das decisões daquela época. A arquitetura vigente usa SQLite em execução e snapshots duráveis no Neon; em hospedagem com disco efêmero, o arquivo local não é a fonte durável.

## Instalação e verificação

Requer Node.js >=22.13. Preserve configurações, banco e uploads existentes ao atualizar.

```bash
npm ci
npm run check
npm test
npm run test:09915hf1
npm run test:audit
npm run smoke
npm start
```

`test:09915hf1` mantém o nome por compatibilidade e verifica a recuperação acumulada com a identidade HF2. Scripts de releases antigas preservam expectativas históricas; não são todos gates da versão atual.

## Persistência

Configure `DATABASE_URL` ou `GAMEINDEX_DATABASE_URL` com a conexão Neon na hospedagem. Não inclua credenciais no repositório. Preserve as demais variáveis de produção. A migração 047 é aditiva, mantém os dados existentes e guarda os bytes de avatares e mídias locais no SQLite para inclusão nos snapshots. Arquivos antigos ainda presentes e referenciados são incorporados na inicialização; arquivos já perdidos não podem ser recuperados desta forma.

Use uma única instância escritora. Snapshots são assíncronos; não equivalem a replicação transacional síncrona. O limite padrão de snapshot é 64 MiB, configurável até 256 MiB. O volume de uploads deve ser acompanhado.

## Entrega

- `BUG_AUDIT_0.9915_I1_HF2.md`: achados, correções, testes e limites.
- `UPDATE_ONLY_README_0.9915_I1_HF2.md`: aplicação do pacote sobre a base correta.
- `UPDATE_ONLY_FILES_0.9915_I1_HF2.txt`: arquivos alterados incluídos.

A arte definitiva dos 50 avatares continua pendente: os SVGs atuais são placeholders, conforme o README de `public/assets/profile-avatars`.
