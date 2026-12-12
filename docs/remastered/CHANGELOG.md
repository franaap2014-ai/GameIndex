# Changelog Rebirth

## 11/12/2026

- Substituída a camada visual Remastered inicial pela identidade Atlas: preto mineral, branco quente, tipografia de sistema e acentos por classificação.
- Refeito o lobby; catálogo, favoritos, contagens e recomendações vêm dos endpoints existentes. Erros e ausência de conteúdo deixam de parecer recomendações válidas.
- Cabeçalho de 72px no desktop e 64px no mobile; busca móvel em diálogo, rail no desktop e drawer único. O módulo mobile antigo mantém helpers, mas não injeta navegação ou busca duplicada.
- Configurações organizadas por seção, seção musical integrada ao player, foco preservado e escritas de preferências serializadas.
- Biblioteca, dossiê de jogo, conversa Dexter e ferramentas recebem hierarquia própria. IDs e fluxos de edição existentes são preservados. Algumas ferramentas avançadas ainda mantêm a estrutura funcional anterior.
- Removido o carregamento automático do remaster 0.93 e do sintetizador independente. Bootstrap e assets usam chave `rebirth1` para invalidar cache antigo.
- Entrada de jogo passou a ser explícita por botão ou `?cinematic=1`; apresentação do lobby por botão. Transição de tema preserva o destino quando interrompida e respeita preferências de movimento.
- Trilha original `Enter the Index`, 56 compassos, 84 BPM, 160 segundos, Ogg e MP3 locais. Player único com proteção contra respostas atrasadas, pausa e mute persistentes.
- Dexter ganhou aliases, recomendações filtradas, recuperação de conhecimento com fontes e validade, modos públicos honestos e contexto isolado por usuário/conversa.
- Chamadas a providers limitam tamanho e tempo, rejeitam redirects, exigem HTTPS fora do Ollama local e propagam cancelamento.
- Testes focados e integração mobile adicionados; CI de desenvolvimento e empacotamento incremental verificam que UPDATE aplicado à base reproduz FULL.

## Compatibilidade

Sem alteração de schema, concessão de permissões, compra de serviços, migração manual no Neon ou deploy no Render. O identificador 0.992/I3 é mantido por compatibilidade. Integrações remotas Ollama em HTTP precisam usar HTTPS; apenas loopback continua permitido em HTTP.
