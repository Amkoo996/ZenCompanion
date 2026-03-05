import { GoogleGenAI } from "@google/genai";
import { MoodLog } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getAIAdvice(moods: MoodLog[], language: string = 'bs') {
  const recentMood = moods[0];
  const prompt = `
    Korisnik je trenutno u raspoloženju: ${recentMood?.mood || 'nepoznato'} (ocena ${recentMood?.score || 3}/5).
    Prethodni logovi: ${JSON.stringify(moods.slice(1, 5))}.
    
    Na osnovu ovoga, daj jedan kratak, saosećajan savet ili motivacionu poruku (maksimalno 2 rečenice).
    Jezik: ${language === 'en' ? 'English' : 'Bosanski/Srpski'}.
    Budi topao i podržavajući kao prijatelj.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text;
  } catch (error) {
    console.error("AI Error:", error);
    return language === 'en' ? "I'm here for you. Take a deep breath." : "Tu sam za tebe. Diši duboko.";
  }
}

export async function chatWithAI(message: string, history: any[], language: string = 'bs') {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: `Ti si ZenCompanion, AI wellness asistent. Tvoj cilj je da pružiš podršku, saslušaš korisnika i predložiš jednostavne wellness vežbe. 
      Nikada ne daj medicinske dijagnoze. Budi empatičan i kratak. 
      Jezik: ${language === 'en' ? 'English' : 'Bosanski'}.`,
    }
  });

  try {
    const response = await chat.sendMessage({ message });
    return response.text;
  } catch (error) {
    return "Izvini, trenutno ne mogu da odgovorim. Pokušaj ponovo kasnije.";
  }
}
