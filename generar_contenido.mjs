import { GoogleGenAI } from "@google/genai";

// Asegúrate de que la clave de API de Gemini esté configurada como una variable
// de entorno (ej: GEMINI_API_KEY) o pásala directamente en el constructor.
// Si ya está configurada como variable de entorno, el constructor la detectará automáticamente.
const ai = new GoogleGenAI({});

/**
 * Función principal para llamar al modelo Gemini y generar contenido.
 */
async function main() {
  console.log("Iniciando la generación de contenido...");

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      // Este es el prompt (la instrucción) que se envía al modelo.
      contents: "Explain how AI works in a few words",
    });

    console.log("--- Respuesta de Gemini ---");
    console.log(response.text);
    console.log("---------------------------");

  } catch (error) {
    console.error("Ocurrió un error al llamar a la API de Gemini:", error);
    console.log("Asegúrate de haber instalado el paquete '@google/genai' y de tener tu clave API configurada correctamente.");
  }
}

// Ejecuta la función principal
await main();