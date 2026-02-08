
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateProductDetails = async (name: string, brand: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Genera una descrizione elegante e seducente in italiano per un prodotto chiamato "${name}" del marchio "${brand}". Includi anche 3-5 note olfattive o caratteristiche principali.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING, description: "Una descrizione poetica." },
            notes: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Lista di caratteristiche o note."
            },
            category: { type: Type.STRING, description: "La categoria del prodotto." }
          },
          required: ["description", "notes", "category"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Errore Gemini Product:", error);
    return null;
  }
};

export const generateBlogContent = async (title: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Scrivi un articolo di blog professionale ed elegante per una profumeria di lusso. Il titolo è: "${title}". L'articolo deve essere coinvolgente, informativo e in perfetto stile beauty italiano.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            excerpt: { type: Type.STRING, description: "Un breve riassunto accattivante di 2 righe." },
            content: { type: Type.STRING, description: "L'articolo completo (almeno 300 parole)." },
            category: { type: Type.STRING, description: "Una categoria adatta (es. Beauty, Tendenze, Fragranze)." }
          },
          required: ["excerpt", "content", "category"]
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Errore Gemini Blog:", error);
    return null;
  }
};
