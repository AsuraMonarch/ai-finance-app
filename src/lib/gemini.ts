import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getFinancialAdvice(query: string, context: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          text: `You are a professional financial advisor. Based on the user's financial data and context, provide helpful, actionable, and encouraging advice. 
          Context: ${context}
          User Query: ${query}`
        }
      ],
      config: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
      }
    });

    return response.text || "I'm sorry, I couldn't process that request at the moment.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error: Unable to connect to the AI advisor. Please check your API key.";
  }
}
