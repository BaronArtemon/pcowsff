
import { GoogleGenAI, Type } from "@google/genai";
import { AiAnalyzedRequirements, Room } from "../types";

const apiKey =
  import.meta.env.VITE_GEMINI_API_KEY ||
  import.meta.env.VITE_API_KEY ||
  "";
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

/**
 * Analyzes a floorplan or dashboard screenshot to extract smart home system counts.
 */
export const getRequirementsFromImage = async (
  imageBase64: string
): Promise<AiAnalyzedRequirements> => {
  if (!ai) {
    throw new Error(
      "Missing Gemini API key. Set VITE_GEMINI_API_KEY to enable AI analysis."
    );
  }
  const prompt = `
    You are a Smart Home System Auditor. Analyze this screenshot (dashboard or floorplan).
    Identify all smart home control elements.
    
    Look for:
    - Lighting icons/sliders (Relay vs Dimmable).
    - Climate/AC/HVAC zones or thermostat icons.
    - Curtains/Blinds/Shutter icons.
    - Audio zone controls or speaker icons.
    - Security cameras or alarm sensors.
    - Wall keypads or tablet displays shown in the layout.

    Return a JSON object with project-wide totals:
    1. lightingCircuits (Total groups of lights)
    2. dimmableCircuits (Subset of lighting that has brightness control)
    3. hvacZones (Distinct AC units or temperature zones)
    4. shutterMotors (Motorized curtains/blinds)
    5. audioZones (Discrete rooms with music)
    6. dataPoints (Network outlets)
    7. userInterfaces (Wall switches/keypads)
    8. touchPanels (Large central screens)
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { 
        parts: [
          { inlineData: { mimeType: "image/png", data: imageBase64.split(',')[1] } },
          { text: prompt }
        ] 
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            lightingCircuits: { type: Type.NUMBER },
            dimmableCircuits: { type: Type.NUMBER },
            hvacZones: { type: Type.NUMBER },
            shutterMotors: { type: Type.NUMBER },
            audioZones: { type: Type.NUMBER },
            dataPoints: { type: Type.NUMBER },
            userInterfaces: { type: Type.NUMBER },
            touchPanels: { type: Type.NUMBER }
          },
          required: [
            "lightingCircuits", "dimmableCircuits", "hvacZones", 
            "shutterMotors", "audioZones", "dataPoints", 
            "userInterfaces", "touchPanels"
          ]
        },
        temperature: 0.1,
      }
    });

    if (!response.text) throw new Error("Empty AI response");
    return JSON.parse(response.text.trim()) as AiAnalyzedRequirements;
  } catch (error) {
    console.error("AI Audit Error:", error);
    throw new Error("Failed to scan image. Please ensure the screenshot is high resolution and clear.");
  }
};

/**
 * Analyzes meeting transcripts or notes to update room configurations
 */
export const processMeetingNotes = async (
  transcript: string,
  existingRooms: Room[]
): Promise<any> => {
  if (!ai) {
    return {};
  }
  const roomList = existingRooms.map(r => `ID: ${r.id}, Name: ${r.name}, Type: ${r.type}`).join('\n');
  
  const prompt = `
    Update the smart home configuration based on these notes:
    "${transcript}"

    EXISTING ROOMS:
    ${roomList}

    Return a JSON object where keys are Room IDs and values are ONLY the changes to the "functions" property.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { text: prompt },
      config: { responseMimeType: "application/json" }
    });

    return response.text ? JSON.parse(response.text.trim()) : {};
  } catch (error) {
    return {};
  }
};
