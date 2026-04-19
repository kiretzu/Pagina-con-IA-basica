// ============================================================
// CONFIGURACIÓN DE LA API — GROQ
// API 100% gratuita, sin tarjeta de crédito
// Obtén tu clave en: https://console.groq.com → "API Keys"
// ============================================================

// 🔑 REEMPLAZA este valor con tu API Key de Groq (empieza con gsk_...)
const API_KEY = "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";

// Endpoint de Groq — compatible con el estándar OpenAI
const API_URL = "https://api.groq.com/openai/v1/chat/completions";

// Modelo a usar: llama-3.3-70b-versatile es el más capaz en el tier gratuito
// Alternativas gratuitas de Groq:
//   - "llama-3.1-8b-instant"     → más rápido, respuestas cortas
//   - "gemma2-9b-it"             → modelo de Google vía Groq
//   - "mixtral-8x7b-32768"       → buen balance velocidad/calidad
const MODEL = "llama-3.3-70b-versatile";


// ============================================================
// REFERENCIAS A ELEMENTOS DEL DOM
// ============================================================

const topicInput        = document.getElementById("topic");         // Campo de texto del tema
const contentTypeSelect = document.getElementById("contentType");   // Selector tipo de contenido
const lengthSelect      = document.getElementById("length");        // Selector de longitud
const generateBtn       = document.getElementById("generateBtn"); 
const consultaBtn       = document.getElementById("consultaBtn");   // Botón "Generar"
const resultDiv         = document.getElementById("result");        // Div donde aparece el texto
const loader            = document.getElementById("loader");        // Spinner de carga
const copyBtn           = document.getElementById("copyBtn");       // Botón copiar


// ============================================================
// FUNCIÓN PRINCIPAL: construir el prompt y llamar a la API
// ============================================================
  async function generateText(customPrompt = null) {
  if (!customPrompt) { 
  const topic = topicInput.value.trim();

  if (!topic) {
    showError("⚠️ Debes escribir un tema antes de generar el texto.");
    return;
  }
}
  const topic = topicInput.value.trim();
  const contentType = contentTypeSelect.value;
  const length = lengthSelect.value;

  const contentTypeLabels = {
    articulo : "un artículo informativo bien estructurado",
    resumen  : "un resumen claro y conciso",
    historia : "una historia o relato creativo",
    lista    : "una lista de puntos clave con breves explicaciones",
    blog     : "una entrada de blog con tono cercano y dinámico"
  };

  const lengthLabels = {
    corto : "aproximadamente 150 palabras",
    medio : "aproximadamente 300 palabras",
    largo : "aproximadamente 500 palabras"
  };

const prompt = customPrompt 
  ? customPrompt 
  : `Escribe ${contentTypeLabels[contentType]} sobre el siguiente tema: "${topic}".
El texto debe tener ${lengthLabels[length]}.
Escribe en español, con un lenguaje claro y accesible.
No incluyas encabezados como "Artículo:" ni frases introductorias como "Aquí tienes...", ve directo al contenido.`;;

  showLoading(true);

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "system",
            content: "Eres un asistente experto en redacción de contenidos en español."
          },
          {
            role: "user",
            content: prompt
          }
        ]
      })
    });

    const data = await response.json();
    const generatedText = data?.choices?.[0]?.message?.content;

    showResult(generatedText);

  } catch (error) {
    showError(error.message);
  } finally {
    showLoading(false);
  }
}

// ============================================================
// FUNCIÓN: Mostrar / ocultar estado de carga (spinner)
// ============================================================
function showError(message) {
  resultDiv.classList.add("error");
  resultDiv.textContent = message;
}
function showLoading(isLoading) {
  if (isLoading) {
    loader.classList.remove("hidden");      // Mostrar spinner
    resultDiv.classList.add("hidden");      // Ocultar área de resultado
    copyBtn.classList.add("hidden");        // Ocultar botón copiar
    generateBtn.disabled = true;
    consultaBtn.disabled = true;            // Bloquear botón para evitar doble envío
    generateBtn.textContent = "⏳ Generando...";
  } else {
    loader.classList.add("hidden");         // Ocultar spinner
    resultDiv.classList.remove("hidden");   // Mostrar área de resultado
    generateBtn.disabled = false;
    consultaBtn.disabled = false;           // Reactivar botón
    generateBtn.textContent = "🚀 Generar texto";
    consultaBtn.textContent = "🚀 Generar texto magico";
  }
}


// ============================================================
// FUNCIÓN: Mostrar el texto generado correctamente
// ============================================================

function showResult(text) {
  resultDiv.classList.remove("error");  // Limpiar estilo de error previo si existía
  resultDiv.textContent = text;         // Usar textContent (no innerHTML) para evitar XSS
  copyBtn.classList.remove("hidden");   // Mostrar botón de copiar
}


// ============================================================
// FUNCIÓN: Mostrar mensaje de error en el área de resultado
// ============================================================




// ============================================================
// FUNCIÓN: Copiar el texto generado al portapapeles del usuario
// ============================================================

async function copyToClipboard() {
  const text = resultDiv.textContent;

  // No copiar si el área está vacía o muestra un error
  if (!text || resultDiv.classList.contains("error")) return;

  try {
    await navigator.clipboard.writeText(text);   // API nativa del navegador
    // Feedback visual temporal: el botón cambia por 2 segundos
    copyBtn.textContent = "✅ ¡Copiado!";
    setTimeout(() => { copyBtn.textContent = "📋 Copiar"; }, 2000);
  } catch {
    copyBtn.textContent = "❌ Error al copiar";
    setTimeout(() => { copyBtn.textContent = "📋 Copiar"; }, 2000);
  }
}


// ============================================================
// EVENTOS: Conectar elementos del DOM con las funciones
// ============================================================

// Clic en el botón principal "Generar texto"
// Botón normal (usa el formulario)
generateBtn.addEventListener("click", () => generateText());

consultaBtn.addEventListener("click", () => {
  const promptConsulta = "Explícame qué es FromSoftware y por qué es tan importante en los videojuegos.";
  generateText(promptConsulta);
});

// Clic en el botón "Copiar"
copyBtn.addEventListener("click", copyToClipboard);

// Permitir enviar con la tecla Enter desde el campo de tema
topicInput.addEventListener("keydown", (event) => {
  
  if (event.key === "Enter") generateText();
});
