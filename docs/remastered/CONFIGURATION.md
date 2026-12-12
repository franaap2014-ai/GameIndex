# Configuração Rebirth

Preserve a configuração existente. Nenhuma chave real, senha, connection string ou dado de conta faz parte desta entrega. `.env.example` contém somente exemplos.

| Variável | Uso |
| --- | --- |
| `DATABASE_URL` ou `GAMEINDEX_DATABASE_URL` | Conexão Neon para snapshots; manter no servidor |
| `PORT` | Porta HTTP fornecida pela hospedagem |
| `GAMEINDEX_ORIGINAL_HOME_MUSIC` | Padrão habilitado; `0` usa a trilha de home já configurada |
| `DEXTER_PROVIDER` | `ollama` por padrão; `openai`/`openai-compatible` habilitam adaptador cloud |
| `DEXTER_OLLAMA_URL` | Padrão `http://127.0.0.1:11434`; HTTPS obrigatório fora de loopback |
| `DEXTER_MODEL` | Nome do modelo disponibilizado pelo provider configurado |
| `DEXTER_API_KEY` ou `OPENAI_API_KEY` | Credencial do provider cloud, somente no backend |
| `DEXTER_API_BASE_URL` | Base HTTPS compatível; padrão `https://api.openai.com/v1` |
| `MAX_CONCURRENT_AI_TASKS` | Limite existente da fila de IA; preservar valor adequado ao servidor |

Sem provider disponível, Dexter continua consultando catálogo, ajuda do produto e conhecimento verificado. A interface informa o modo real. Isso não equivale a um modelo generativo ativo. A configuração de um provider pode gerar custos externos e não foi realizada nesta entrega.

Não configure credenciais em `public/`, localStorage, URLs, protótipos ou arquivos versionados. O backend deriva permissões e preferências da sessão; cores e controles visuais não concedem função administrativa.

Os arquivos Ogg/MP3 já estão incluídos. Não rode o compositor no startup do Render. FFmpeg e NumPy são necessários somente para reproduzir a composição; FFmpeg/FFprobe também são usados na suíte de áudio.

Preferências de conta continuam no sistema existente. Volume, pausa e silêncio são lembrados no dispositivo; o navegador pode exigir interação para tocar. IDs de conversa ficam na sessão do navegador, enquanto o contexto de Dexter é isolado pelo servidor. O painel de histórico não é um visualizador de transcrições salvas entre dispositivos.
