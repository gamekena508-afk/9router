// Synthetic offline comparison of 9Router's two Antigravity transformations.
// Does not inspect native IDE traffic, read credentials, or contact Google/9Router.
// Antigravity remains archived in the model catalog.
import assert from "node:assert/strict";
import ag from "../open-sse/providers/registry/antigravity.js";
import { PROVIDER_MODELS } from "../open-sse/providers/index.js";
import { openaiToAntigravityRequest } from "../open-sse/translator/request/openai-to-gemini.js";
import { AntigravityExecutor } from "../open-sse/executors/antigravity.js";

assert.equal(ag.models.length, 0, "No unverified Antigravity models may be advertised");
assert.equal(ag.freeTierAvailable, false);
assert.equal(ag.display.deprecated, true);
assert.equal(ag.display.deprecationNotice, "RISK_NOTICE");
assert.equal((PROVIDER_MODELS.ag || []).length, 0);
assert.ok(ag.oauth, "Existing account definition is not deleted");

const fakeCredentials = {
  projectId: "synthetic-offline-project",
  _clientSessionId: "123456",
  connectionId: "synthetic-offline-connection",
};
const fixture = {
  messages: [{ role: "user", content: "TEXTO SINTETICO DE TESTE" }],
  max_tokens: 100,
};
const initial = openaiToAntigravityRequest("gemini-3-flash", fixture, false, fakeCredentials);
const executor = new AntigravityExecutor();
const request = executor.transformRequest("gemini-3-flash", initial, false, fakeCredentials);
assert.equal(request.userAgent, "antigravity");
assert.equal(request.requestType, "agent");
assert.equal(request.model, "gemini-3-flash");
assert.equal(request.project, "synthetic-offline-project");
assert.match(request.requestId, /^agent\/[^/]+\/\d+\/[^/]+\/\d+$/);
assert.equal(request.request.contents[0].parts[0].text, "TEXTO SINTETICO DE TESTE");
assert.equal(request.request.generationConfig.maxOutputTokens, 100);
assert.ok(request.request.sessionId);
assert.equal("accessToken" in request, false);
console.log(JSON.stringify({
  success: true,
  provider: "ag",
  catalogModels: PROVIDER_MODELS.ag.length,
  headerRisk: ag.display.deprecationNotice,
  syntheticKeys: Object.keys(request).sort(),
  syntheticRequestKeys: Object.keys(request.request).sort(),
  requestIdFormat: "agent/{conversation}/{timestamp}/{trajectory}/{step}",
  networkCalls: 0,
  nativeAppCapture: false,
}, null, 2));
