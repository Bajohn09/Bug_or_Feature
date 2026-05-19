// ─────────────────────────────────────────────────────────────────────────────
// CAMBIO DE PROVEEDOR DE IA
// ─────────────────────────────────────────────────────────────────────────────
// Cambia esta variable para alternar entre proveedores:
//   "groq"       → usa Llama 3.3 70B (GRATIS, ideal para demos)
//   "anthropic"  → usa Claude Haiku  (de pago, respuestas más precisas)
//
// Recuerda: el proveedor que elijas debe tener su API key configurada
// en las variables de entorno de Vercel (o en .env.local para desarrollo).
// ─────────────────────────────────────────────────────────────────────────────
const LLM_PROVIDER = "groq"; // ← CAMBIA AQUÍ: "groq" | "anthropic"

// Modelos disponibles por proveedor
const MODELS = {
  groq: "llama-3.3-70b-versatile",
  anthropic: "claude-haiku-4-5-20251001",
};

export default async function handler(req, res) {
  // Solo aceptar POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  const { messages, max_tokens = 300 } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Se requiere un array de mensajes" });
  }

  try {
    let responseText;

    // ── GROQ (Llama 3.3 — formato OpenAI compatible) ──────────────────────
    if (LLM_PROVIDER === "groq") {
      const apiKey = process.env.GROQ_API_KEY;
      if (!apiKey) throw new Error("GROQ_API_KEY no configurada en variables de entorno");

      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: MODELS.groq,
          max_tokens,
          messages,
          temperature: 0.85, // Un poco de creatividad para los comentarios sarcásticos
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        throw new Error(`Groq API error ${response.status}: ${err}`);
      }

      const data = await response.json();
      responseText = data.choices?.[0]?.message?.content;

    // ── ANTHROPIC (Claude Haiku — formato nativo) ──────────────────────────
    } else if (LLM_PROVIDER === "anthropic") {
      const apiKey = process.env.ANTHROPIC_API_KEY;
      if (!apiKey) throw new Error("ANTHROPIC_API_KEY no configurada en variables de entorno");

      // Anthropic separa el system prompt del array de messages
      const systemMessage = messages.find((m) => m.role === "system");
      const userMessages = messages.filter((m) => m.role !== "system");

      const body = {
        model: MODELS.anthropic,
        max_tokens,
        messages: userMessages,
        temperature: 0.85,
      };

      if (systemMessage) {
        body.system = systemMessage.content;
      }

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const err = await response.text();
        throw new Error(`Anthropic API error ${response.status}: ${err}`);
      }

      const data = await response.json();
      responseText = data.content?.[0]?.text;

    } else {
      throw new Error(`Proveedor desconocido: "${LLM_PROVIDER}". Usa "groq" o "anthropic".`);
    }

    if (!responseText) throw new Error("La IA no devolvió respuesta");

    return res.status(200).json({ content: responseText });

  } catch (error) {
    console.error("[bug-o-feature] Error en /api/chat:", error.message);
    return res.status(500).json({
      error: "Error al conectar con la IA",
      detail: error.message,
    });
  }
}
