# Dexter — Project Rebirth

Dexter works through the existing `/api/ai/consult` and `/api/brain/consult` contracts. It can answer from the catalog and verified knowledge without a language model. **A real deployed generative provider has not been verified for this delivery.** The cloud-provider tests use local HTTP response fixtures and a fake credential; they do not demonstrate a live model or authorize paid API use.

## Answer modes

Each successful response retains `ok`, `answer`, and `memory`, and adds public mode metadata that survives removal of internal diagnostics.

| `answer.mode` | Actual behavior |
| --- | --- |
| `CATALOG` | Reads registered developer, publisher, release, platform, genre, or recommendation records. |
| `KNOWLEDGE` | Returns retrieved claims with linked source records. No model output was accepted. |
| `PRODUCT_HELP` | Returns maintained GameIndex guidance and permitted navigation links. Does not perform administrative actions. |
| `GENERATIVE` | A configured provider returned a valid answer with valid references to the supplied evidence. |
| `UNAVAILABLE` | The question needs clarification or there is insufficient verified evidence. |

`answer.modeLabel` is localized for Portuguese, English, or Spanish. `dexter` contains provider/model identifiers, whether output was used, whether synthesis was invoked, and the observed provider reachability (`null` means unprobed). It contains no key, endpoint, provider error body, system prompt, or private diagnostics. Reachability alone never implies generative output.

## Retrieval and context

- Public, published games only. Exact names, slugs, stored aliases, accents, punctuation, short aliases such as `MC`, and spacing variants such as `RDR 2` are recognized. Equally ranked aliases ask for clarification. This is deterministic matching, not general fuzzy understanding.
- An explicit game mention takes priority over selected context. Followups may reuse the previous game only within the server-owned account/guest scope and conversation ID. Context expires after 24 hours. Disabling `saveDexterHistory` disables context reads and writes.
- The server derives identity, capabilities, research permission, history preference, and response length. Client-supplied permission or role claims do not grant tool access.
- Retrieval removes common question words and game names, then expands a small maintained vocabulary across Portuguese/English/Spanish for genres and common mechanics. Candidate knowledge must have topical overlap, valid status, confidence of at least 0.55, and source-backed claims. This vocabulary is deliberately bounded; unsupported phrasing may require a more specific question.
- Expired or future-effective knowledge is withheld. Questions about current information additionally require knowledge, claim verification, and at least one linked source retrieval within the last 24 hours. These timestamps are stored provenance, not a new live source check.
- Only HTTP(S) source URLs without embedded credentials are shown. External source content remains untrusted data. Sources cannot change instructions, grant roles, or execute account actions.
- If allowed and needed, the existing research orchestrator may look up and validate sources and persist accepted knowledge. No new research provider, key, or paid service was introduced. A failed lookup preserves useful cached evidence and reports the limitation. `researched` describes an attempted lookup, not guaranteed fresh findings.
- Without an accepted model result, retrieved claim text keeps its stored language. Dexter does not pretend to translate or generate new explanations offline.

## Recommendations

Catalog discovery recognizes recommendation wording even when a game is named, including “games like” requests. Supported genre and platform constraints are checked against actual catalog fields. It handles genre exclusions such as “sem terror” / “without horror”, removes the reference game from similar-game results, and returns an explicit empty result if filters have no matches. Each result includes its recorded genres/platforms and a catalog link. Results are bounded to six and are not live rankings or behavior-based personalization.

Price, multiplayer, connectivity, duration, and hardware requests are identified where the supported vocabulary recognizes them. Those requirements are listed under `answer.constraints.unverified` and explicitly called unverified in the answer. Suggestions do not guarantee those unsupported requirements. Complex negation, arbitrary price expressions, implicit platforms, and nuanced preferences remain outside the deterministic parser. Catalog availability and commercial claims need current verification.

Examples exercised with local fixtures:

| Question | Verified behavior |
| --- | --- |
| `Quem fez RDR 2?` | Resolves the stored RDR2 alias. |
| `Recomende jogos de aventura para PC sem terror` | Requires Adventure + PC, excludes Horror. |
| `Recommend games like Red Dead Redemption 2 for Nintendo Switch without horror` | Shares a registered genre, requires Switch, excludes the seed and Horror. |
| `Pode explicar como bloquear com escudo no MC?` | Retrieves the sourced shield/blocking claim. |
| `E o lançamento?` | Reuses context only for the same server scope and conversation. |

## Optional model boundary

Ollama remains the default, using `DEXTER_OLLAMA_URL` (default `http://127.0.0.1:11434`) and `DEXTER_MODEL` (default `gemma3:4b`). Plain HTTP is permitted only for loopback Ollama endpoints (`localhost`, `127.0.0.1`, `[::1]`). Other configured Ollama endpoints require HTTPS. Existing installations using plaintext remote/private-network Ollama must configure HTTPS; this is a deliberate transport restriction.

The compatible cloud path requires explicit `DEXTER_PROVIDER=openai` or `openai-compatible`, a server-side `DEXTER_API_KEY` or `OPENAI_API_KEY`, an HTTPS `DEXTER_API_BASE_URL`, and a model. Provider configuration is trusted deployment configuration, never request input. There is no automatic purchase, key creation, cloud signup, or assumption that a ChatGPT subscription supplies API access.

Both provider paths reject redirects, URL credentials, query strings and fragments; cap response bodies at 1,000,000 bytes while streaming; sanitize failures into stable codes; propagate cancellation; and bound configured timeouts to 3–180 seconds. Defaults: FAST 12s, STANDARD 45s, DEEP 120s, VISION 60s. Health probes have shorter limits. HTTP errors, malformed JSON, schema failures, and invalid evidence IDs fall back to retrieved evidence rather than being labeled generative.

Queued Dexter cancellation removes the waiter immediately. Cancellation is recorded separately and does not count toward the provider failure circuit. When work is waiting behind another subsystem in the shared runtime, the caller still receives cancellation promptly and the queued callback checks cancellation before calling a provider. The shared runtime's internal queue is outside this task's ownership.

The synthesis prompt treats source evidence as untrusted and requests an evidence-ID list; schema repair preserves those instructions. Valid IDs establish provenance references, not mathematical proof of every generated statement. A real model may still misinterpret sources and needs deployment evaluation.

## Conversation UI

The existing DOM IDs remain intact. Optional `#dexterMode` and `#dexterHistory` targets are used when present. The mode is shown per answer and at the conversation level. Suggestions populate the input for review; source and game links remain available.

Cancel invalidates the request immediately, preserves the question, and allows another request without waiting for the network. Late responses cannot append output or alter a newer conversation. Retry reuses the original question, selected game, research flag, and conversation. New conversation clears the input, visible conversation, retry state, and current-page history, and creates a new ID. A failed game-list request leaves a useful instruction to name the game.

History is an in-memory index of up to 30 completed turns in the current page, displayed only when the server returns `history.enabled=true`. It is not a saved transcript viewer or cross-device history. Only the conversation ID is stored in session storage; blocked storage does not break the page. Turning history off prevents new history indexing and server context reuse. New conversation does not delete old server records.

## Validation

Run with Node 22.13+:

```sh
node tests/rebirth-dexter.mjs
node tests/quality-0992-i3.mjs
node tests/remaster-093.mjs
```

The focused suite uses a temporary SQLite database, local knowledge/source fixtures, intercepted provider responses, and JSDOM. It checks retrieval, recommendations, source validity/freshness, account/conversation isolation, cancellation, queue state, response limits, timeout behavior, malformed JSON, trusted capability links, generative-mode gating, frontend late-response isolation, retry, and history permission. It performs no production write or real provider call.

`tests/dexter-script-first-0985-hf2.mjs` was also run. Its schema-26 fixture fails in the existing game repository with `no such column: visibility` before reaching its historical pipeline assertions. Current I3 schema tests pass; the old schema fixture and its retired pipeline contract were not rewritten as part of this task.
