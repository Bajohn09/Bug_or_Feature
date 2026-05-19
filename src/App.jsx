import { useState, useEffect, useRef } from "react";

// ─── ROLES ───────────────────────────────────────────────────────────────────
const ROLES = [
  { id: "analyst",  emoji: "📊", label: "Analista de Datos" },
  { id: "scientist",emoji: "🧪", label: "Científico de Datos" },
  { id: "engineer", emoji: "⚙️", label: "Ingeniero de Datos" },
  { id: "custom",   emoji: "✍️", label: "Otro rol..." },
];

// ─── ESCENARIOS PREDEFINIDOS ──────────────────────────────────────────────────
const SCENARIOS = {
  analyst: [
    { text: "El dashboard de ventas muestra crecimiento del 200%... porque alguien dividió por cero en la fórmula del mes pasado.", correct: "bug" },
    { text: "El reporte automático llega todos los lunes a las 3am con un correo que dice 'Urgente: revisar antes del lunes'.", correct: "bug" },
    { text: "El filtro de fechas tiene opciones: 'Este mes', 'Mes pasado', y 'La semana que Gaviria era presidente'.", correct: "feature" },
    { text: "Cuando exportas a Excel, los números negativos aparecen en rojo... pero también los positivos mayores a 1.000.", correct: "bug" },
    { text: "El KPI principal del CEO siempre muestra exactamente 97.3%. Nadie sabe por qué. Nadie pregunta.", correct: "feature" },
    { text: "La tabla dinámica se 'actualiza sola' cada vez que alguien en Medellín abre el archivo.", correct: "bug" },
    { text: "El gráfico de torta tiene 23 categorías. La más pequeña se llama 'Otros (ver anexo F-7)'.", correct: "feature" },
    { text: "Hay una columna en el reporte llamada 'Ajuste_Manuel_v2_REAL'. Lleva 3 años en producción.", correct: "feature" },
    { text: "El sistema genera alertas cuando las ventas bajan más del 5%... y también cuando suben más del 5%.", correct: "bug" },
    { text: "El indicador de satisfacción del cliente se calcula dividiendo los correos de queja por el número de cafés tomados ese día.", correct: "bug" },
  ],
  scientist: [
    { text: "El modelo tiene 99.8% de accuracy en entrenamiento. En producción predice 'positivo' para absolutamente todo.", correct: "bug" },
    { text: "El pipeline de ML tiene un paso llamado 'magia.py' que nadie toca porque 'si funciona no lo arregles'.", correct: "feature" },
    { text: "El modelo de churn fue entrenado con datos de 2019. Los clientes de ahora son considerados 'casos extremos'.", correct: "bug" },
    { text: "Cada vez que re-entrenas el modelo, los resultados cambian completamente. El científico senior dice que 'está aprendiendo'.", correct: "feature" },
    { text: "El feature más importante del modelo es 'ID_cliente'. El modelo es básicamente una tabla de lookup glorificada.", correct: "bug" },
    { text: "La función de pérdida personalizada incluye un parámetro llamado 'correccion_juancho' con valor fijo de 0.73.", correct: "feature" },
    { text: "El modelo fue validado con los mismos datos de entrenamiento. El equipo lo llama 'validación interna optimista'.", correct: "bug" },
    { text: "Hay un notebook llamado 'modelo_final_v2_este_sí_funciona_DEFINITIVO.ipynb' desplegado en producción.", correct: "feature" },
    { text: "El modelo predice bien de lunes a jueves. Los viernes 'está cansado' según el data scientist principal.", correct: "bug" },
    { text: "La documentación del modelo dice únicamente 'ver con Camilo'. Camilo se fue a vivir a Canadá hace 2 años.", correct: "bug" },
  ],
  engineer: [
    { text: "El pipeline ETL corre dos veces porque 'la primera ejecución limpia los archivos temporales de la segunda'.", correct: "feature" },
    { text: "Hay una tabla en producción llamada 'tabla_temporal_2021'. Nadie sabe qué hay adentro. Nadie la toca.", correct: "bug" },
    { text: "El job de Airflow solo funciona si lo corres manualmente primero. El scheduler lo 'activa'.", correct: "feature" },
    { text: "La arquitectura del datalake tiene 4 zonas: bronze, silver, gold, y 'carpeta_jorge' que tiene 2TB sin catalogar.", correct: "bug" },
    { text: "El proceso de ingestión dura 6 horas, pero si lo cancelas y vuelves a correr dura 20 minutos.", correct: "bug" },
    { text: "La conexión a la base de datos tiene timeout de 30 segundos... excepto los martes que se pone en 5 minutos solo.", correct: "bug" },
    { text: "El script de transformación principal se llama 'fix_final_v3_USAR_ESTE.sql' y tiene exactamente 4.000 líneas.", correct: "feature" },
    { text: "Los logs del pipeline dicen 'ERROR' pero los datos llegan bien. Los que dicen 'SUCCESS' son los que realmente fallan.", correct: "feature" },
    { text: "Hay un cron job que corre cada 13 minutos. Nadie recuerda quién lo programó ni para qué sirve.", correct: "bug" },
    { text: "La API de datos responde en 200ms salvo que consultes más de 3 registros, ahí sube a 45 segundos exactos.", correct: "bug" },
  ],
};

// ─── HELPER: LLAMAR A LA IA VÍA BACKEND ──────────────────────────────────────
async function callAI(messages, max_tokens = 300) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages, max_tokens }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return data.content;
}

// ─── COMENTARIOS DE FALLBACK ──────────────────────────────────────────────────
const FALLBACK_COMMENTS = [
  "Bien, parce. Eso lo sabe hasta el señor de la tienda que nunca ha abierto un computador, pero bueno, bienvenido al club.",
  "Acertó. Anote eso en su hoja de vida porque de aquí en adelante solo va cuesta abajo..",
  "¡Bien! Casi tan impresionante como cuando el pasante encontró el error que llevaba 3 años en el código. Casi.",
  "Eso estuvo bueno, ¿eh? Lástima que el 80% de su trabajo lo hace el VLOOKUP de su compañero.",
  "Uy, parce... eso sí quedó feo. Como un merge conflict en viernes.",
];

// ─── COMPONENTES AUXILIARES ───────────────────────────────────────────────────
function TerminalCursor() {
  const [v, setV] = useState(true);
  useEffect(() => {
    const t = setInterval(() => setV(x => !x), 530);
    return () => clearInterval(t);
  }, []);
  return <span style={{ opacity: v ? 1 : 0 }}>█</span>;
}

function Spinner({ size = 20 }) {
  return (
    <div style={{
      width: size, height: size,
      border: `${size > 30 ? 3 : 2}px solid rgba(0,255,157,0.2)`,
      borderTopColor: "#00ff9d",
      borderRadius: "50%",
      animation: "spin 0.8s linear infinite",
      flexShrink: 0,
    }} />
  );
}

// ─── ESTILOS ──────────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Bebas+Neue&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --green:   #00ff9d;
    --yellow:  #FFD700;
    --red:     #FF4444;
    --bg:      #0a0a0a;
    --green10: rgba(0,255,157,0.10);
    --green03: rgba(0,255,157,0.03);
    --yellow04: rgba(255,215,0,0.04);
    --red10:   rgba(255,68,68,0.10);
  }

  body { background: var(--bg); }

  .root {
    min-height: 100vh;
    background: var(--bg);
    font-family: 'Share Tech Mono', monospace;
    color: var(--green);
    position: relative;
    overflow-x: hidden;
  }

  /* CRT effects */
  .scanlines {
    position: fixed; inset: 0; pointer-events: none; z-index: 90;
    background: repeating-linear-gradient(
      0deg, transparent, transparent 2px,
      rgba(0,255,157,0.013) 2px, rgba(0,255,157,0.013) 4px
    );
  }
  .vignette {
    position: fixed; inset: 0; pointer-events: none; z-index: 89;
    background: radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.75) 100%);
  }

  .wrap {
    max-width: 700px;
    margin: 0 auto;
    padding: 20px 18px 48px;
    position: relative;
    z-index: 1;
  }

  /* Typography */
  .title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(52px, 12vw, 88px);
    color: var(--green);
    line-height: 1;
    letter-spacing: 4px;
    text-shadow: 0 0 28px rgba(0,255,157,0.55), 0 0 56px rgba(0,255,157,0.18);
    text-align: center;
  }
  .subtitle {
    font-size: 10px;
    color: var(--yellow);
    letter-spacing: 5px;
    text-transform: uppercase;
    text-align: center;
    margin-top: 5px;
    opacity: 0.75;
  }

  /* Boxes */
  .box {
    border: 1px solid var(--green);
    background: var(--green03);
    padding: 18px 22px;
    margin: 14px 0;
    position: relative;
    box-shadow: 0 0 18px rgba(0,255,157,0.08), inset 0 0 18px rgba(0,255,157,0.02);
  }
  .box-label {
    position: absolute;
    top: -9px; left: 14px;
    background: var(--bg);
    padding: 0 7px;
    font-size: 9px;
    color: var(--green);
    opacity: 0.6;
    letter-spacing: 2px;
  }
  .box-yellow {
    border-color: var(--yellow);
    background: var(--yellow04);
    box-shadow: 0 0 18px rgba(255,215,0,0.07);
  }
  .box-yellow .box-label { color: var(--yellow); opacity: 0.7; }

  /* Progress */
  .progress-row {
    display: flex; align-items: center; gap: 10px; margin: 12px 0;
  }
  .progress-track {
    flex: 1; height: 3px;
    background: rgba(0,255,157,0.12);
    border: 1px solid rgba(0,255,157,0.25);
  }
  .progress-fill {
    height: 100%;
    background: var(--green);
    box-shadow: 0 0 6px var(--green);
    transition: width 0.4s ease;
  }
  .progress-num {
    font-size: 10px; color: var(--green); opacity: 0.6; white-space: nowrap;
  }

  /* Scenario text */
  .scenario {
    font-size: clamp(14px, 2.4vw, 16px);
    line-height: 1.75;
    color: #e0ffe8;
    padding: 4px 0;
  }

  /* Choice buttons */
  .choices {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    margin: 20px 0;
  }
  .btn-choice {
    border: 2px solid;
    background: transparent;
    padding: 18px 12px;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 26px;
    letter-spacing: 3px;
    cursor: pointer;
    transition: background 0.15s, box-shadow 0.15s, transform 0.1s;
    position: relative;
  }
  .btn-choice:disabled { cursor: default; }
  .btn-choice-sub {
    display: block;
    font-family: 'Share Tech Mono', monospace;
    font-size: 9px;
    letter-spacing: 2px;
    margin-top: 5px;
    opacity: 0.8;
  }

  .btn-bug  { border-color: var(--red);   color: var(--red);   text-shadow: 0 0 8px rgba(255,68,68,0.35); }
  .btn-bug:hover:not(:disabled)    { background: var(--red10);  box-shadow: 0 0 18px rgba(255,68,68,0.25); }
  .btn-bug.selected                { background: rgba(255,68,68,0.18); box-shadow: 0 0 24px rgba(255,68,68,0.35); }

  .btn-feat { border-color: var(--green); color: var(--green); text-shadow: 0 0 8px rgba(0,255,157,0.35); }
  .btn-feat:hover:not(:disabled)   { background: var(--green10); box-shadow: 0 0 18px rgba(0,255,157,0.25); }
  .btn-feat.selected               { background: rgba(0,255,157,0.18); box-shadow: 0 0 24px rgba(0,255,157,0.35); }

  .btn-correct { animation: pop 0.35s ease; }
  @keyframes pop { 0%,100%{transform:scale(1)} 50%{transform:scale(1.05)} }

  /* Verdict */
  .verdict {
    text-align: center;
    padding: 12px 16px;
    margin: 12px 0;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 30px;
    letter-spacing: 4px;
    animation: fadeDown 0.3s ease;
  }
  .verdict-ok  { color: var(--green); border: 1px solid var(--green); background: var(--green10); text-shadow: 0 0 16px rgba(0,255,157,0.5); }
  .verdict-bad { color: var(--red);   border: 1px solid var(--red);   background: var(--red10);   text-shadow: 0 0 16px rgba(255,68,68,0.5); }
  @keyframes fadeDown { from{opacity:0;transform:translateY(-10px)} to{opacity:1;transform:translateY(0)} }

  /* AI comment */
  .ai-text { color: var(--yellow); font-size: 14px; line-height: 1.65; }
  .ai-loading { display: flex; align-items: center; gap: 10px; }

  /* Buttons — generic */
  .btn-primary {
    width: 100%;
    border: 2px solid var(--green);
    background: var(--green10);
    color: var(--green);
    font-family: 'Bebas Neue', sans-serif;
    font-size: 20px;
    letter-spacing: 4px;
    padding: 15px;
    cursor: pointer;
    transition: background 0.2s, box-shadow 0.2s;
    margin-top: 8px;
  }
  .btn-primary:hover { background: rgba(0,255,157,0.17); box-shadow: 0 0 18px rgba(0,255,157,0.28); }

  .btn-cta {
    width: 100%;
    border: 2px solid var(--yellow);
    background: rgba(255,215,0,0.06);
    color: var(--yellow);
    font-family: 'Bebas Neue', sans-serif;
    font-size: 24px;
    letter-spacing: 5px;
    padding: 17px;
    cursor: pointer;
    transition: background 0.2s, box-shadow 0.2s;
    margin-top: 14px;
    text-shadow: 0 0 8px rgba(255,215,0,0.35);
  }
  .btn-cta:hover:not(:disabled) { background: rgba(255,215,0,0.13); box-shadow: 0 0 22px rgba(255,215,0,0.28); }
  .btn-cta:disabled { opacity: 0.35; cursor: default; }

  /* Role grid */
  .role-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 16px 0; }
  .btn-role {
    border: 1px solid rgba(0,255,157,0.35);
    background: transparent;
    color: var(--green);
    font-family: 'Share Tech Mono', monospace;
    font-size: 13px;
    padding: 16px 12px;
    cursor: pointer;
    transition: border-color 0.18s, background 0.18s, box-shadow 0.18s;
    text-align: left;
    line-height: 1.5;
  }
  .btn-role:hover { border-color: var(--green); background: var(--green10); box-shadow: 0 0 12px rgba(0,255,157,0.18); }
  .role-emoji { font-size: 22px; display: block; margin-bottom: 5px; }

  /* Text input */
  .input {
    width: 100%;
    background: transparent;
    border: 1px solid rgba(0,255,157,0.45);
    color: var(--green);
    font-family: 'Share Tech Mono', monospace;
    font-size: 14px;
    padding: 11px 14px;
    outline: none;
    margin: 6px 0;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .input::placeholder { color: rgba(0,255,157,0.3); }
  .input:focus { border-color: var(--green); box-shadow: 0 0 9px rgba(0,255,157,0.18); }

  /* Score chip */
  .chip {
    display: inline-block;
    border: 1px solid var(--yellow);
    padding: 3px 12px;
    font-size: 12px;
    color: var(--yellow);
  }

  /* Misc */
  .divider { border: none; border-top: 1px solid rgba(0,255,157,0.13); margin: 18px 0; }
  .tag {
    display: inline-block;
    border: 1px solid rgba(255,215,0,0.35);
    padding: 2px 7px;
    font-size: 9px;
    color: var(--yellow);
    margin: 2px;
    opacity: 0.75;
    letter-spacing: 1px;
  }
  .small-label {
    font-size: 9px;
    color: rgba(0,255,157,0.45);
    letter-spacing: 3px;
    text-transform: uppercase;
    margin-bottom: 5px;
  }
  .intro-text { font-size: 13px; color: rgba(0,255,157,0.7); line-height: 1.85; }

  /* Loading screen */
  .loading-wrap {
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; min-height: 55vh; gap: 18px;
  }
  .blink { animation: blink 1.1s ease infinite; }
  @keyframes blink { 0%,100%{opacity:.7} 50%{opacity:.2} }

  /* Result */
  .result-score {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(64px, 16vw, 108px);
    line-height: 1;
    text-align: center;
  }
  .answer-dots { display: flex; gap: 7px; justify-content: center; flex-wrap: wrap; margin: 14px 0; }
  .dot { width: 13px; height: 13px; border-radius: 50%; }
  .dot-ok  { background: var(--green); box-shadow: 0 0 5px var(--green); }
  .dot-bad { background: var(--red);   box-shadow: 0 0 5px var(--red); }

  @keyframes spin { to { transform: rotate(360deg); } }

  @media (max-width: 460px) {
    .choices { grid-template-columns: 1fr; }
    .role-grid { grid-template-columns: 1fr; }
    .btn-choice { font-size: 22px; }
  }
`;

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen]         = useState("intro");    // intro | roles | loading | game | result
  const [roleId, setRoleId]         = useState(null);
  const [roleName, setRoleName]     = useState("");
  const [customInput, setCustomInput] = useState("");
  const [scenarios, setScenarios]   = useState([]);
  const [idx, setIdx]               = useState(0);
  const [score, setScore]           = useState(0);
  const [answers, setAnswers]       = useState([]);
  const [choice, setChoice]         = useState(null);
  const [correct, setCorrect]       = useState(null);
  const [isRight, setIsRight]       = useState(null);
  const [comment, setComment]       = useState("");
  const [loadingComment, setLoadingComment] = useState(false);
  const [aiError, setAiError]       = useState(false);

  // ── Generate sarcastic comment ─────────────────────────────────────────────
  const fetchComment = async (scenario, userChoice, correctAnswer, role) => {
    setLoadingComment(true);
    setComment("");
    setAiError(false);
    const right = userChoice === correctAnswer;
    try {
      const text = await callAI([
        {
          role: "user",
          content: `Eres un sistema de IA sarcástico, irreverente en el juego "¿Bug o Feature?".
El jugador es un(a) ${role}.
Escenario: "${scenario}"
Respuesta correcta: ${correctAnswer === "bug" ? "BUG 🐛" : "FEATURE ✨"}
El jugador respondió: ${userChoice === "bug" ? "BUG 🐛" : "FEATURE ✨"} y ${right ? "ACERTÓ ✓" : "SE EQUIVOCÓ ✗"}.

Escribe UN comentario sarcástico de máximo 2 oraciones en español informal.
${right
  ? "Felicítalo con condescendencia, como si fuera lo más obvio del mundo."
  : "Burlarté con humor sarcastico que el jugador se ria de las respuestas"
}
Referencia el escenario específico. Sé gracioso, no cruel. Máximo 55 palabras.`,
        },
      ], 160);
      setComment(text);
    } catch {
      setAiError(true);
      setComment(FALLBACK_COMMENTS[Math.floor(Math.random() * FALLBACK_COMMENTS.length)]);
    }
    setLoadingComment(false);
  };

  // ── Start game (custom role needs AI-generated scenarios) ──────────────────
  const startGame = async (id, name) => {
    setRoleId(id);
    setRoleName(name);
    setScreen("loading");

    let list;
    if (id !== "custom") {
      list = SCENARIOS[id];
    } else {
      try {
        const raw = await callAI([
          {
            role: "user",
            content: `Eres un generador de escenarios para el juego "¿Bug o Feature?" ambientado en Colombia.
El jugador es un(a) "${name}".
Genera exactamente 6 situaciones absurdas y graciosas sobre datos, software o tecnología que le pasarían a alguien con ese rol en una empresa.
Usa referencias culturales colombianas (ciudades, expresiones, personajes) cuando sea natural.
Responde SOLO con JSON válido sin ningún texto extra ni backticks:
{"items":[{"text":"escenario","correct":"bug"},{"text":"escenario","correct":"feature"}]}
Los valores de "correct" solo pueden ser "bug" o "feature". Alterna de forma variada.`,
          },
        ], 800);
        const parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
        list = parsed.items;
      } catch {
        // fallback genérico si la IA falla
        list = [
          { text: "El sistema solo funciona si tienes el Excel del 2018 abierto en segundo plano.", correct: "feature" },
          { text: "El botón de Guardar guarda... pero en la carpeta de otro usuario.", correct: "bug" },
          { text: "La base de datos tarda 3 horas en responder cuando hay partido de la Selección Colombia.", correct: "bug" },
          { text: "El log de errores dice 'Todo bien' cuando falla y '¡ALERTA!' cuando funciona.", correct: "feature" },
        ];
      }
    }

    setScenarios(list);
    setIdx(0);
    setScore(0);
    setAnswers([]);
    setChoice(null);
    setCorrect(null);
    setIsRight(null);
    setComment("");
    setScreen("game");
  };

  // ── Handle player choice ───────────────────────────────────────────────────
  const handleChoice = async (picked) => {
    if (choice) return;
    const cur = scenarios[idx];
    const rightAnswer = cur.correct;
    const won = picked === rightAnswer;

    setChoice(picked);
    setCorrect(rightAnswer);
    setIsRight(won);
    if (won) setScore(s => s + 1);
    setAnswers(prev => [...prev, { picked, rightAnswer, won }]);

    await fetchComment(cur.text, picked, rightAnswer, roleName);
  };

  // ── Next question or results ───────────────────────────────────────────────
  const handleNext = () => {
    if (idx + 1 >= scenarios.length) {
      setScreen("result");
    } else {
      setIdx(i => i + 1);
      setChoice(null);
      setCorrect(null);
      setIsRight(null);
      setComment("");
    }
  };

  const handleRestart = () => {
    setScreen("intro");
    setRoleId(null);
    setRoleName("");
    setCustomInput("");
    setScenarios([]);
    setIdx(0);
    setScore(0);
    setAnswers([]);
    setChoice(null);
    setCorrect(null);
    setIsRight(null);
    setComment("");
  };

  // ── Final score message ────────────────────────────────────────────────────
  const finalMsg = () => {
    const n = scenarios.length || 1;
    const pct = score / n;
    if (pct === 1)   return { txt: "¡Perfecto, parce! Eres el/la DURO/A del sistema. Hasta los bugs te tienen miedo. 🏆", color: "#00ff9d" };
    if (pct >= 0.7)  return { txt: "Muy bien, pero no se emocione tanto que todavía hay un .py llamado 'fix_final_ESTE_SÍ.py' con su nombre. 😏", color: "#FFD700" };
    if (pct >= 0.5)  return { txt: "Pasó... raspando. Como el ICFES pero con datos. 😬", color: "#FF9900" };
    return             { txt: "Ome, ¿seguro que trabaja con datos? Hasta el Excel del contador hubiese hecho mejor. 💀", color: "#FF4444" };
  };

  const progress = scenarios.length ? (idx / scenarios.length) * 100 : 0;
  const fm = screen === "result" ? finalMsg() : null;

  return (
    <>
      <style>{CSS}</style>
      <div className="root">
        <div className="scanlines" />
        <div className="vignette" />

        <div className="wrap">

          {/* ── INTRO ─────────────────────────────────────────────────────── */}
          {screen === "intro" && (
            <>
              <div style={{ padding: "28px 0 18px" }}>
                <div className="title">¿BUG O FEATURE?</div>
                <div className="subtitle">El juego donde la culpa siempre es del usuario&nbsp;•&nbsp;Hecho en Colombia 🇨🇴</div>
              </div>

              <div className="box">
                <span className="box-label">SISTEMA ACTIVO</span>
                <p className="intro-text">
                  &gt; Bienvenido/a al sistema de evaluación profesional más inútil de la industria tech colombiana.<br />
                  &gt; Se te mostrarán situaciones <em>reales</em> del día a día con datos y software.<br />
                  &gt; Tu misión: decidir si es un <span style={{ color: "#FF4444" }}>🐛 BUG</span> o una <span style={{ color: "#00ff9d" }}>✨ FEATURE</span>.<br />
                  &gt; La IA te juzgará. Con todo el sarcasmo del caso. <TerminalCursor />
                </p>
              </div>

              <div style={{ textAlign: "center", margin: "10px 0" }}>
                <span className="tag">ANALISTAS</span>
                <span className="tag">CIENTÍFICOS DE DATOS</span>
                <span className="tag">INGENIEROS</span>
                <span className="tag">Y MÁS...</span>
              </div>

              <button className="btn-cta" onClick={() => setScreen("roles")}>
                INICIAR SISTEMA →
              </button>
            </>
          )}

          {/* ── ROL SELECTION ─────────────────────────────────────────────── */}
          {screen === "roles" && (
            <>
              <div style={{ padding: "22px 0 14px", textAlign: "center" }}>
                <div className="title" style={{ fontSize: "clamp(38px,9vw,68px)" }}>¿CUÁL ES TU ROL?</div>
                <div className="subtitle">El sistema calibrará el nivel de burla en consecuencia</div>
              </div>

              <div className="box">
                <span className="box-label">SELECCIÓN DE PERFIL</span>
                <p className="intro-text">&gt; Elige tu perfil profesional para personalizar los escenarios. <TerminalCursor /></p>
              </div>

              <div className="role-grid">
                {ROLES.filter(r => r.id !== "custom").map(r => (
                  <button key={r.id} className="btn-role" onClick={() => startGame(r.id, r.label)}>
                    <span className="role-emoji">{r.emoji}</span>
                    {r.label}
                  </button>
                ))}
              </div>

              <hr className="divider" />

              <div className="small-label">¿Tienes otro rol? La IA generará escenarios especiales para ti:</div>
              <input
                className="input"
                placeholder="ej: Product Manager, Practicante de Sistemas, El que sabe de Excel..."
                value={customInput}
                onChange={e => setCustomInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && customInput.trim() && startGame("custom", customInput.trim())}
              />
              <button
                className="btn-cta"
                onClick={() => startGame("custom", customInput.trim())}
                disabled={!customInput.trim()}
                style={{ fontSize: "20px" }}
              >
                GENERAR MI JUEGO →
              </button>
            </>
          )}

          {/* ── LOADING ───────────────────────────────────────────────────── */}
          {screen === "loading" && (
            <div className="loading-wrap">
              <div className="title" style={{ fontSize: "clamp(32px,8vw,52px)" }}>CARGANDO...</div>
              <Spinner size={38} />
              <p className="intro-text blink" style={{ textAlign: "center" }}>
                &gt; Consultando con la IA más sarcástica de Colombia... <TerminalCursor />
              </p>
              <p style={{ fontSize: "10px", color: "rgba(0,255,157,0.35)", textAlign: "center" }}>
                Generando escenarios para: <span style={{ color: "#FFD700" }}>{roleName}</span>
              </p>
            </div>
          )}

          {/* ── GAME ──────────────────────────────────────────────────────── */}
          {screen === "game" && scenarios.length > 0 && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px", paddingTop: "16px" }}>
                <span style={{ fontSize: "10px", color: "rgba(0,255,157,0.45)", letterSpacing: "2px" }}>
                  {roleName.toUpperCase()}
                </span>
                <span className="chip">PUNTAJE: {score}/{scenarios.length}</span>
              </div>

              <div className="progress-row">
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <div className="progress-num">{idx + 1}/{scenarios.length}</div>
              </div>

              <div className="box">
                <span className="box-label">ESCENARIO_{String(idx + 1).padStart(2, "0")}</span>
                <p className="scenario">&gt; {scenarios[idx].text}</p>
              </div>

              <div className="choices">
                <button
                  className={`btn-choice btn-bug ${choice === "bug" ? "selected" : ""} ${choice && correct === "bug" ? "btn-correct" : ""}`}
                  onClick={() => handleChoice("bug")}
                  disabled={!!choice}
                >
                  🐛 BUG
                  {choice && correct === "bug" && <span className="btn-choice-sub">← CORRECTO</span>}
                </button>
                <button
                  className={`btn-choice btn-feat ${choice === "feature" ? "selected" : ""} ${choice && correct === "feature" ? "btn-correct" : ""}`}
                  onClick={() => handleChoice("feature")}
                  disabled={!!choice}
                >
                  ✨ FEATURE
                  {choice && correct === "feature" && <span className="btn-choice-sub">← CORRECTO</span>}
                </button>
              </div>

              {choice && (
                <>
                  <div className={`verdict ${isRight ? "verdict-ok" : "verdict-bad"}`}>
                    {isRight ? "✓ ¡CORRECTO, PARCE!" : "✗ OME, QUÉ OSO..."}
                  </div>

                  <div className="box box-yellow" style={{ animationDelay: "0.1s" }}>
                    <span className="box-label">🤖 LA IA OPINA</span>
                    {loadingComment ? (
                      <div className="ai-loading">
                        <Spinner size={16} />
                        <span className="blink ai-text" style={{ fontSize: "12px" }}>Formulando juicio sarcástico...</span>
                      </div>
                    ) : (
                      <p className="ai-text">
                        {comment} {!aiError && <TerminalCursor />}
                      </p>
                    )}
                  </div>

                  {!loadingComment && (
                    <button className="btn-primary" onClick={handleNext}>
                      {idx + 1 >= scenarios.length ? "VER RESULTADO FINAL →" : "SIGUIENTE →"}
                    </button>
                  )}
                </>
              )}
            </>
          )}

          {/* ── RESULT ────────────────────────────────────────────────────── */}
          {screen === "result" && fm && (
            <>
              <div style={{ padding: "22px 0 14px", textAlign: "center" }}>
                <div className="title" style={{ fontSize: "clamp(32px,7vw,58px)" }}>RESULTADO FINAL</div>
                <div className="subtitle">{roleName.toUpperCase()}</div>
              </div>

              <div className="box" style={{ textAlign: "center", padding: "30px 20px" }}>
                <span className="box-label">PUNTUACIÓN</span>
                <div className="result-score" style={{ color: fm.color }}>
                  {score}
                  <span style={{ fontSize: "38%", color: "rgba(0,255,157,0.4)" }}>/{scenarios.length}</span>
                </div>

                <div className="answer-dots">
                  {answers.map((a, i) => (
                    <div key={i} className={`dot ${a.won ? "dot-ok" : "dot-bad"}`} title={a.won ? "Correcto" : "Incorrecto"} />
                  ))}
                </div>

                <div style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: "14px",
                  color: fm.color,
                  lineHeight: "1.65",
                  marginTop: "16px",
                  padding: "14px 16px",
                  border: `1px solid ${fm.color}`,
                  background: `${fm.color}12`,
                }}>
                  {fm.txt}
                </div>
              </div>

              <button className="btn-cta" onClick={handleRestart}>
                VOLVER A JUGAR →
              </button>

              <p style={{ textAlign: "center", fontSize: "10px", color: "rgba(0,255,157,0.28)", marginTop: "22px", lineHeight: "1.9" }}>
                Hecho con 🤖 IA + ☕ tinto<br />
                Ningún dato fue dañado en la producción de este juego
              </p>
            </>
          )}

        </div>
      </div>
    </>
  );
}
