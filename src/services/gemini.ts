
import { GoogleGenAI, Type } from "@google/genai";
import { RoomInput } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeFloorplan = async (base64Image: string): Promise<{ rooms: Partial<RoomInput>[], confidence: number }> => {
  const prompt = `
    Analyze this floorplan image. Identify all rooms and estimate their floor area in square meters.
    For each room, count visible lighting fixtures, potential sensor locations, and windows (for shutters).
    Return a JSON object with a list of rooms.
    
    JSON Schema:
    {
      "rooms": [
        {
          "name": "string (e.g. Living Room, Master Bed)",
          "type": "string (Living, Bedroom, Kitchen, Bathroom, Corridor, Office, Other)",
          "area_m2": number,
          "counts": {
             "lights": number,
             "windows": number
          }
        }
      ],
      "confidence": number (0-1)
    }
  `;
  
  try {
     // Fixed: Changed model from 'gemini-2.5-flash-image' (strictly for generation/editing) to 'gemini-3-flash-preview' for vision analysis.
     // Fixed: Simplified contents structure to use standard parts object format.
     const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/png", data: base64Image.split(',')[1] } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
           type: Type.OBJECT,
           properties: {
             rooms: { 
               type: Type.ARRAY,
               items: {
                 type: Type.OBJECT,
                 properties: {
                   name: { type: Type.STRING },
                   type: { type: Type.STRING },
                   area_m2: { type: Type.NUMBER },
                   counts: {
                     type: Type.OBJECT,
                     properties: {
                       lights: { type: Type.NUMBER },
                       windows: { type: Type.NUMBER }
                     }
                   }
                 }
               }
             },
             confidence: { type: Type.NUMBER }
           }
        }
      }
    });
    
    if (response.text) {
        return JSON.parse(response.text);
    }
    return { rooms: [], confidence: 0 };
  } catch (e) {
    console.error("AI Analysis Failed", e);
    return { rooms: [], confidence: 0 };
  }
};
