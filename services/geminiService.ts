
import { GoogleGenAI } from "@google/genai";
import type { AgeGroup } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateStory = async (prompt: string, ageGroup: AgeGroup): Promise<string> => {
  try {
    const fullPrompt = `You are an expert storyteller named 'Isaac Teacher'. Your audience is ${ageGroup}. Write a short, engaging, and easy-to-read story based on this idea: "${prompt}". The story should be suitable for learning and have a clear, simple narrative. Avoid complex vocabulary or sentence structures. The story must be in English.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
      config: {
        temperature: 0.8,
        topP: 0.95,
      }
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating story:", error);
    throw new Error("Failed to generate the story from the AI model.");
  }
};

export const translateStory = async (story: string, languageName: string): Promise<string> => {
  if (languageName.toLowerCase() === 'english') {
    return story;
  }
  
  try {
    const fullPrompt = `You are an expert translator. Translate the following story into ${languageName}. The translation must be accurate, natural-sounding, and maintain the simple, easy-to-read tone of the original text, suitable for a language learner.\n\nSTORY:\n"""\n${story}\n"""`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
      config: {
        temperature: 0.7,
      }
    });

    return response.text.trim();
  } catch (error) {
    console.error(`Error translating story to ${languageName}:`, error);
    throw new Error(`Failed to translate the story to ${languageName}.`);
  }
};
