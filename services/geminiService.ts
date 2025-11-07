import { GoogleGenAI } from "@google/genai";

// The API key is injected by the environment.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might show a UI message, but for this context, an error is fine.
  console.error("API_KEY environment variable not set. Please ensure it is configured.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY as string });

export const generateVeoPrompt = async (
  userInput: string, 
  styles: string[],
  details: { [key: string]: string[] }
): Promise<string> => {
  if (!userInput.trim()) {
    throw new Error("User input cannot be empty.");
  }

  const model = "gemini-2.5-flash";
  
  const detailInstructions = Object.entries(details)
    .filter(([, values]) => values.length > 0)
    .map(([key, values]) => {
      return `- **${key.charAt(0).toUpperCase() + key.slice(1)}:** Incorporate the following elements: ${values.join(', ')}.`;
    })
    .join('\n');

  let styleInstruction = '';
  if (styles.length > 0) {
    styleInstruction = `- **Style Integration:** The video must strongly reflect the following style(s): ${styles.join(', ')}. Weave these aesthetics naturally into the description.`;
  }

  const masterPrompt = `
    You are an expert prompt engineer for Google's Veo 3.1 video generation model. 
    Your task is to take a user's simple description, selected styles, and specific details, then transform them into a single, detailed, high-quality prompt that will produce a stunning video.

    Combine the user's core idea with the following specific details to create a single, fluid descriptive paragraph. Do not use lists or bullet points in the final output.
    
    **User's Core Idea:** "${userInput}"

    **Specific Details to Include:**
    ${detailInstructions}
    ${styleInstruction}

    Follow these best practices for Veo prompting:
    1.  **Be Specific and Detailed:** Combine all elements into a cohesive scene.
    2.  **Subject:** Clearly define the main subject(s).
    3.  **Action:** Describe what the subject is doing in detail.
    4.  **Setting/Environment:** Paint a picture of the location.
    5.  **Camera Work:** Specify camera shots, angles, and movements.
    6.  **Style/Aesthetics:** Define the visual style.
    7.  **Lighting:** Describe the lighting conditions.
    
    Your output must be ONLY the generated prompt, with no additional explanations, labels, or introductory text like "Optimized Prompt:".
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: masterPrompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error generating prompt with Gemini API:", error);
    if (error instanceof Error && error.message.includes('API key not valid')) {
       throw new Error("Invalid API key. Please check your configuration.");
    }
    throw new Error("Failed to generate prompt. The model may be busy. Please try again later.");
  }
};
