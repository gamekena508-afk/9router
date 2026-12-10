# Antigravity (ag) — Arquivado do catálogo de modelos utilizáveis

**Data:** 10/12/2026
**Decisão:** remover as dez configurações Antigravity do catálogo ativo do 9Router; manter o código do provedor, as conexões, os históricos e o material técnico para auditoria, sem novos testes OAuth.

## Status e motivo

- **ARRISCADO:** o próprio cadastro `open-sse/providers/registry/antigravity.js` marca o provedor como `deprecated: true`, com `deprecationNotice: "RISK_NOTICE"`. O aviso informa possível restrição/banimento da conta ao usar sessão OAuth por proxy; não houve autorização para contornar tal restrição.
- **FALHA OBSERVADA DA INTEGRAÇÃO:** em 10/12/2026, uma requisição deliberada a `ag/gemini-3-flash` via `POST /v1/chat/completions` retornou **ReadTimeout em 23.469 ms, sem status HTTP nem resposta de modelo**. O painel mostrou, em seguida, **1 Connected + 1 Error (403)**, contra duas conectadas antes. A coincidência temporal não comprova a causa do 403.
- **NÃO HOMOLOGADO:** nenhum dos dez modelos recebeu resposta útil confirmada. Um teste inconclusivo e nove não testados. Não declarar que os modelos Google/Claude/GPT-OSS em si falharam.
- **CATÁLOGO RETIRADO:** `models: []` no registro Antigravity. O provedor é mantido para diagnóstico e rastreabilidade, mas não deve aparecer como opção de modelo ativa. Não remove credenciais, não executa logout, não altera outras integrações.
- **NÃO MARCAR COMO GRATUITO UTILIZÁVEL:** embora o painel tenha exibido cota 100% para dois modelos em duas contas, porcentagem de cota não provou roteamento ou autorização OAuth. O registro não deve anunciar modelos gratuitos disponíveis.

## Investigação local do formato de requisição do aplicativo/CLI

**O que foi realmente inspecionado:** código do 9Router que tenta interceptar e traduzir requisições do aplicativo/IDE Antigravity, incluindo:

- `src/mitm/config.js` — reconhece destinos Cloud Code e caminhos `:generateContent` e `:streamGenerateContent`, com correspondência de nomes do modelo. Esse código descreve o tráfego nativo que o MITM *espera interceptar*.
- `src/mitm/handlers/antigravity.js` — o interceptador recebe um JSON nativo e o repassa ao 9Router, onde identifica o envelope por `body.userAgent === "antigravity"` e `body.request.contents`.
- `open-sse/translator/request/antigravity-to-openai.js` — parser de entrada: `{project, model, userAgent, requestType, requestId, request:{ contents, systemInstruction, tools, toolConfig, generationConfig, sessionId }}`.
- `open-sse/translator/request/openai-to-gemini.js` — gera aproximadamente esse envelope partindo do padrão OpenAI, inclusive `requestType: "agent"`, `sessionId`, histórico em `contents` e ferramentas. O ID gerado inicialmente nessa camada pode ser substituído no executor.
- `open-sse/executors/antigravity.js` — constrói a requisição upstream; seleciona `v1internal:generateContent` ou `v1internal:streamGenerateContent?alt=sse`, configura o identificador no formato `agent/<conversa>/<timestamp>/<trajetória>/<passo>`, aplica `requestType=agent` e `image_gen` para imagens, normaliza partes com `thoughtSignature` e retira campos de raciocínio incompatíveis.
- `src/mitm/server.js` — código local de passagem/reescrita de cabeçalhos do tráfego do aplicativo, com distinção entre requisição nativa e rota intermediada.

**Limite de verificação:** esses arquivos são implementação **do proxy**, não uma captura atual autenticada do CLI/IDE oficial. Não inspecionei o pacote interno do aplicativo nem uma amostra nativa atual, byte a byte. Por isso não se pode afirmar que o envelope, os cabeçalhos e os identificadores sintetizados pelo 9Router coincidam com os do aplicativo na versão instalada.

O teste que falhou enviou **OpenAI `messages` para o 9Router**, exigindo conversão. Não foi uma requisição nativa do aplicativo com `request.contents`. Essa diferença é um **risco real de incompatibilidade**, mas não há evidência suficiente para afirmar que ela foi a causa única do timeout/403.

### Exemplo apenas esquemático do envelope esperado pelo adaptador

```json
{
  "project": "<identificador do projeto>",
  "model": "<modelo nativo>",
  "userAgent": "antigravity",
  "requestType": "agent",
  "requestId": "<identificador da etapa>",
  "request": {
    "sessionId": "<sessão>",
    "contents": [{"role": "user", "parts": [{"text": "<mensagem sintética>"}]}],
    "generationConfig": {"maxOutputTokens": 100}
  }
}
```

**Não executar esse JSON nem usá-lo como esquema oficial garantido.** É uma simplificação da implementação local; projetos e sessões reais são sensíveis. Não registrar cookies, OAuth access/refresh tokens, prompts pessoais ou corpos reais completos nos relatórios.

## Dez configurações retiradas do catálogo ativo

| ID no registro antes do arquivamento | Nome anterior | Estado de teste |
|---|---|---|
| `gemini-3-flash-agent` | Gemini 3.5 Flash High | Não testado |
| `gemini-3.5-flash-low` | Gemini 3.5 Flash Medium | Não testado |
| `gemini-3.5-flash-extra-low` | Gemini 3.5 Flash Low | Não testado |
| `gemini-pro-agent` | Gemini 3.1 Pro High | Não testado |
| `gemini-3.1-pro-low` | Gemini 3.1 Pro Low | Não testado |
| `claude-sonnet-4-6` | Claude Sonnet 4.6 Thinking | Não testado |
| `claude-opus-4-6-thinking` | Claude Opus 4.6 Thinking | Não testado |
| `gpt-oss-120b-medium` | GPT-OSS 120B Medium | Não testado |
| `gemini-3-flash` | Gemini 3 Flash | **Uma tentativa — ReadTimeout 23.469 ms, nenhum HTTP** |
| `gemini-3.1-flash-image` | Gemini 3.1 Flash Image | Não testado; modalidade imagem |

Estes IDs eram entradas estáticas no registro `ag`. As rotas `gemini/antigravity-preview-*` da integração Gemini **são outras entradas**, não incluídas nesta retirada.

## Próximas condições antes de qualquer reconsideração

1. Comparar **sem novas chamadas OAuth de inferência** as estruturas do adaptador com uma captura legítima, sanitizada e autorizada do CLI/IDE nativo, quando existir; não acessar dados protegidos nem usar interceptação disfarçada.
2. Validar com testes unitários locais o parsing, os campos e a transformação usando payloads artificiais.
3. Investigar o 403 em logs seguros, sem tentar forçar autenticação nem alternar contas para contornar bloqueios.
4. Só reintroduzir modelos após autorização explícita, risco de conta esclarecido, compatibilidade comprovada e pelo menos uma inferência HTTP200 com ID correto, saída útil e fim normal.

## Evidências preservadas

- `C:\Users\nasci\Documents\Celia-v02\tools\benchmarks\missao02\AUDITORIA-9ROUTER\ANTIGRAVITY-LACUNA-2026-12-10.md`
- `C:\Users\nasci\Documents\Celia-v02\tools\benchmarks\missao02\AUDITORIA-9ROUTER\ANTIGRAVITY-TESTE-REAL-2026-12-10.md`
- `C:\Users\nasci\Documents\Celia-v02\tools\benchmarks\missao02\AUDITORIA-9ROUTER\AG-TESTES-REAIS-2026-12-10.json`

**Controle de escopo:** remoção apenas da lista ativa de modelos Antigravity. Sem exclusão do provedor, sem mexer nas conexões OAuth, sem alteração das dez rotas de outros provedores, sem nova chamada nem pagamento.
