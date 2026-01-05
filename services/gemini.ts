
import { GoogleGenAI, Type } from "@google/genai";
import { Habit, AIInsight } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getHabitInsights = async (habits: Habit[]): Promise<AIInsight> => {
  const habitsSummary = habits.map(h => `${h.title} (${h.status})`).join(", ");
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze these habits: ${habitsSummary}. Provide psychological insights on the current progress and suggest 3 new small habits to improve well-being.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          advice: { type: Type.STRING, description: "Psychological feedback on current progress." },
          suggestions: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "3 small new habits to try."
          },
          motivationalQuote: { type: Type.STRING, description: "A quote to inspire the user." }
        },
        required: ["advice", "suggestions", "motivationalQuote"]
      }
    }
  });

  return JSON.parse(response.text || "{}") as AIInsight;
};

export const suggestHabitIdeas = async (goal: string): Promise<string[]> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `The user wants to achieve: "${goal}". Suggest 5 specific, measurable habits.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      }
    }
  });
  return JSON.parse(response.text || "[]");
};
