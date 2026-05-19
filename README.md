# 🐛 ¿Bug o Feature?
> El juego de datos más sarcástico de Colombia 🇨🇴

Un juego interactivo para analistas, científicos e ingenieros de datos donde la IA te juzga con todo el sarcasmo colombiano del caso.

---

## 🗂 Estructura del proyecto

```
bug-o-feature/
├── api/
│   └── chat.js          ← Función serverless (proxy seguro a la IA)
├── src/
│   ├── main.jsx         ← Entrada de React
│   └── App.jsx          ← Juego completo
├── index.html
├── vite.config.js
├── vercel.json
├── package.json
├── .env.example
└── .gitignore
```

---

## 🔑 Configuración de API Keys

### Opción A — Groq (GRATIS, recomendado para demos)
1. Crea cuenta en [console.groq.com](https://console.groq.com)
2. Ve a **API Keys** → **Create API Key**
3. Copia la clave (empieza por `gsk_...`)

### Opción B — Anthropic / Claude (de pago, mayor calidad)
1. Crea cuenta en [console.anthropic.com](https://console.anthropic.com)
2. Ve a **API Keys** → **Create Key**
3. Copia la clave (empieza por `sk-ant-...`)

---

## ⚙️ Cambiar de proveedor de IA

Abre `api/chat.js` y cambia la línea 14:

```js
// Para usar Groq (Llama 3.3 — GRATIS):
const LLM_PROVIDER = "groq";

// Para usar Anthropic (Claude Haiku — de pago):
const LLM_PROVIDER = "anthropic";
```

Recuerda tener la API key del proveedor elegido en las variables de entorno.

---

## 🚀 Despliegue en Vercel (gratis, ~10 minutos)

### Paso 1 — Instalar dependencias
```bash
npm install
```

### Paso 2 — Subir a GitHub
1. Crea un repositorio nuevo en [github.com](https://github.com/new)
2. Arrastra todos los archivos del proyecto al repo (drag & drop en la UI de GitHub)
3. Haz commit

### Paso 3 — Conectar con Vercel
1. Ve a [vercel.com](https://vercel.com) e inicia sesión con tu cuenta de GitHub
2. Clic en **"Add New Project"**
3. Selecciona el repositorio `bug-o-feature`
4. En **Environment Variables**, agrega:
   - Nombre: `GROQ_API_KEY` → Valor: tu clave de Groq
   - (Opcional) Nombre: `ANTHROPIC_API_KEY` → Valor: tu clave de Anthropic
5. Clic en **Deploy** ✅

Vercel te dará una URL pública como `bug-o-feature.vercel.app` — ¡compártela con quien quieras!

---

## 💻 Desarrollo local

```bash
# 1. Copia el archivo de entorno
cp .env.example .env.local

# 2. Edita .env.local con tus API keys reales
# (GROQ_API_KEY=gsk_... o ANTHROPIC_API_KEY=sk-ant-...)

# 3. Instala dependencias
npm install

# 4. Corre el servidor local (incluye las funciones serverless)
npm run dev
# Abre http://localhost:3000
```

> **Nota:** `npm run dev` usa `vercel dev` que levanta tanto el frontend como
> las funciones serverless en el mismo puerto. Necesitas tener `vercel` en el PATH
> (se instala automáticamente con las devDependencies).

---

## 🎮 Funcionalidades

- **4 roles predefinidos:** Analista, Científico y Ingeniero de Datos + rol personalizado
- **Generación dinámica:** Para roles personalizados, la IA genera escenarios únicos
- **Comentarios sarcásticos en vivo:** La IA responde con jerga colombiana después de cada respuesta
- **Temas colombianos:** Escenarios con referencias locales (ciudades, expresiones, cultura)
- **Estética terminal:** CRT verde neón, efectos de scanlines, tipografía monospace

---

## 🛡 Seguridad

- Las API Keys **nunca** se exponen al usuario ni al navegador
- Toda la comunicación con la IA pasa por la función serverless `api/chat.js`
- Las claves solo viven en las variables de entorno de Vercel

---

## 📦 Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + Vite |
| Serverless | Vercel Functions (Node.js) |
| IA (opción A) | Groq — Llama 3.3 70B (gratis) |
| IA (opción B) | Anthropic — Claude Haiku (pago) |
| Hosting | Vercel (gratis) |
| Costo total | $0 con Groq |
