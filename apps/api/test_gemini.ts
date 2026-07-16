import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config({ path: '../../.env' });

async function test() {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    console.log('Using API key:', apiKey);
    const ai = new GoogleGenAI({ apiKey });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Hello, how are you?',
    });
    console.log('Success:', response.text);
  } catch (error) {
    console.error('Error:', error);
  }
}

test();
