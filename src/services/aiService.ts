import { GoogleGenAI } from "@google/genai";
import { PersonalizationContext, HairstyleDefinition } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateHairstyle(
  imageContent: string, // base64
  style: string | HairstyleDefinition,
  context?: PersonalizationContext
): Promise<string> {
  const model = "gemini-2.5-flash-image";

  let styleName = typeof style === "string" ? style : style.name;
  let styleDetails = "";
  if (typeof style !== "string") {
    styleDetails = `Region/Vibe: ${style.region}\nLength: ${style.length}\nTexture: ${style.texture}`;
  }

  let subjectTarget = "Adult";
  let subjectDescription = "person";
  if (context) {
    if (context.useGender) {
      if (context.gender === 'Male') {
        subjectTarget = "Adult Male";
        subjectDescription = "man";
      } else if (context.gender === 'Female') {
        subjectTarget = "Adult Female";
        subjectDescription = "woman";
      } else {
        subjectTarget = "Adult";
        subjectDescription = "person";
      }
    }
  }

  let conditioning = `Target Identity: ${subjectTarget}. `;
  if (context) {
    if (context.useAge && context.age) conditioning += `Target age is exactly ${context.age} years old. `;
  }

  const prompt = `You are a specialist high-end AI hair stylist. 
Given this portrait of a ${subjectDescription}, generate a single large 4k resolution image with a 1.8mm macro aesthetic. Give them a highly detailed, professional and stylish new hairstyle.
${styleDetails ? `\nSTYLE SPECIFICATIONS:\n${styleDetails}\n` : ""}
CRITICAL REQUIREMENTS FOR SIMULATION:
1. PRESERVE IDENTITY: Do NOT change facial structure, jawline, skin texture, or eyes. The person must look exactly like themselves.
2. PHOTOREALISM: Must be 4k resolution, 1.8mm lens look, hyper-realistic, match original lighting perfectly but enhance overall presentation.
3. BLENDING: Ensure hair volume, edges, and (if male) sideburns/beard blend perfectly naturally.
4. ONLY ONE STYLE: Generate one cohesive, large, high-quality portrait image.`;

  try {
    const result = await ai.models.generateContent({
      model,
      contents: [
        {
          parts: [
            {
              inlineData: {
                data: imageContent.split(",")[1] || imageContent,
                mimeType: "image/png",
              },
            },
            { text: prompt },
          ],
        },
      ],
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        }
      }
    });

    const part = result.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
    if (part?.inlineData?.data) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
    
    throw new Error("No image data returned from AI model");
  } catch (error) {
    console.error(`Error generating style ${style}:`, error);
    throw error;
  }
}

export async function saveToDisk(imageData: string, filename: string): Promise<string> {
    try {
        const response = await fetch('/api/save-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ imageData, filename })
        });
        const data = await response.json();
        return data.path;
    } catch (error) {
        console.error("Error calling save-image API:", error);
        throw error;
    }
}
