export default {
  id: "ollama",
  priority: 30,
  // Mission 03: official cloud API is billed per token; two routes returned HTTP 402.
  // Keep the connection and models, but do not advertise this provider as usable Free Tier.
  hasFree: false,
  catalogTier: "paid",
  catalogStatus: "Pago por token (Ollama Cloud); 2 rotas retornaram HTTP 402, outras sem homologação gratuita.",
  alias: "ollama",
  display: {
    name: "Ollama Cloud",
    icon: "cloud",
    color: "#ffffffff",
    textIcon: "OL",
    website: "https://ollama.com",
    notice: {
      text: "Ollama Cloud is billed per token. Free monthly subscription does not guarantee free requests; verify included credits before calling. Recent 9Router probes returned HTTP 402.",
      apiKeyUrl: "https://ollama.com/settings/keys",
    },
  },
  category: "freeTier",
  transport: {
    baseUrl: "https://ollama.com/api/chat",
    validateUrl: "https://ollama.com/api/tags",
    format: "ollama",
  },
  models: [
    { id: "gpt-oss:120b", name: "GPT OSS 120B" },
    { id: "kimi-k2.5", name: "Kimi K2.5" },
    { id: "glm-5", name: "GLM 5" },
    { id: "minimax-m2.5", name: "MiniMax M2.5" },
    { id: "glm-4.7-flash", name: "GLM 4.7 Flash" },
    { id: "qwen3.5", name: "Qwen3.5" },
    { id: "minimax-m3", name: "MiniMax M3" },
  ],
  serviceKinds: ["llm"],
  features: {
    usage: true,
  },
};
