// Read-only offline regression for the Free vs paid/unverified interface catalog.
// Never accesses user connections or performs network inference.
import assert from "node:assert/strict";
import REGISTRY from "../open-sse/providers/registry/index.js";
import { PROVIDER_MODELS } from "../open-sse/providers/index.js";

const find = (id) => {
  const item = REGISTRY.find((r) => r.id === id);
  assert.ok(item, `provider missing: ${id}`);
  return item;
};

const antigravity = find("antigravity");
const ollama = find("ollama");
const byteplus = find("byteplus");
const groq = find("groq");
const nvidia = find("nvidia");
const codex = find("codex");
const mimoFree = find("mimo-free");
const openCodeFree = find("opencode");

assert.equal(antigravity.catalogTier, "unverified");
assert.equal(antigravity.freeTierAvailable, false);
assert.equal(antigravity.archivedModelCount, 10);
assert.equal(antigravity.models.length, 0);
assert.equal(PROVIDER_MODELS.ag.length, 0);
assert.equal(antigravity.display.deprecationNotice, "RISK_NOTICE");
assert.ok(antigravity.oauth, "archiving must preserve OAuth definition");

assert.equal(ollama.catalogTier, "retired");
assert.equal(ollama.hasFree, false);
assert.equal(ollama.category, "apikey");
assert.equal(ollama.hidden, true, "Ollama fully archived by user's request");
assert.equal(ollama.models.length, 0, "No usable Ollama offers may remain");
assert.equal(PROVIDER_MODELS.ollama.length, 0);
assert.equal(byteplus.catalogTier, "unverified");
assert.equal(byteplus.category, "apikey", "BytePlus must be API Key Provider, not Free Tier");
assert.equal(byteplus.catalogSection, "apiProviders");
assert.ok(byteplus.models.length > 0, "keep BytePlus candidates in catalog");
assert.equal(groq.category, "freeTier");
assert.ok(groq.models.length > 0, "keep Groq free catalogue");
assert.equal(nvidia.category, "freeTier");
assert.ok(nvidia.models.length > 0, "keep NVIDIA free catalogue");
assert.equal(codex.freeTierAvailable, true, "do not downgrade working Codex routes");
assert.equal(mimoFree.catalogTier, "retired", "MiMo Free offer has ended");
assert.equal(mimoFree.hasFree, false);
assert.equal(mimoFree.archivedModelCount, 1);
assert.equal(mimoFree.noAuth, true, "do not invent API key requirement for MiMo Free");
assert.equal(openCodeFree.id, "opencode");
assert.equal(openCodeFree.category, "free", "OpenCode Free must remain in Free");
assert.equal(openCodeFree.hasFree, true);
assert.equal(openCodeFree.noAuth, true);
assert.equal(openCodeFree.catalogTier, undefined, "do not reclassify OpenCode Free without an inference");

// Classification is an interface/status concern, NOT a billing or transport change.
assert.equal(ollama.transport.format, "ollama");
assert.equal(byteplus.category, "apikey");
assert.equal(antigravity.category, "oauth");

console.log(JSON.stringify({
  result: "OK",
  paidProviderArchived: ["ollama"],
  apiKeyProvidersWithUnverifiedFreeAccess: ["byteplus"],
  freeAccessUnverifiedOrArchived: ["antigravity"],
  retiredNoAuth: ["mimo-free"],
  freeProvidersPreserved: ["groq", "nvidia", "codex", "opencode"],
  antigravityActiveModels: PROVIDER_MODELS.ag.length,
  networkCalls: 0,
  productionRestarted: false,
}));
