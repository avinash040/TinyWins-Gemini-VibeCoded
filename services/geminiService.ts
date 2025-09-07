import { GoogleGenAI, Type } from "@google/genai";
import { 
    ComicContent, 
    GeneratedGameContent,
    ChildFacingContentType, 
    ExpertPlanContent, 
    ParentGameIdeaContent, 
    ParentStoryContent, 
    ParentSongContent,
} from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Schemas for Parent-Facing Content ---

const expertPlanSchema = {
  type: Type.OBJECT,
  properties: {
    tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Three actionable, positive parenting tips for encouraging the child with the challenge."
    },
    activity: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "The name of a real-world activity." },
        description: { type: Type.STRING, description: "A brief description of a fun, real-world activity the parent and child can do together related to the challenge." }
      },
      required: ["name", "description"]
    },
    script: {
      type: Type.STRING,
      description: "A short, sample conversational script for the parent to use when talking to their child about the challenge."
    }
  },
  required: ["tips", "activity", "script"]
};

const parentGameSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "A fun, catchy name for a simple real-world game a parent can play with their child." },
        description: { type: Type.STRING, description: "A clear, step-by-step description of how to play the game (3-4 sentences)." },
        materials: { type: Type.ARRAY, items: { type: Type.STRING }, description: "A short list of common household items needed to play the game (or an empty array if none)." }
    },
    required: ["title", "description", "materials"]
};

const parentStorySchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "A charming and simple title for a short story for a parent to read to their child." },
        content: { type: Type.STRING, description: "The full text of a short, encouraging story (3-4 paragraphs) related to the challenge." }
    },
    required: ["title", "content"]
};

const parentSongSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING, description: "A fun, simple title for a song for a parent to sing to their child." },
        lyrics: { type: Type.STRING, description: "Simple, repetitive, and encouraging lyrics for a short song (2-3 verses) related to the challenge, with verse markers like [Verse 1]." },
        tuneSuggestion: { type: Type.STRING, description: "A suggestion for a common, simple tune the song can be sung to (e.g., 'Twinkle, Twinkle, Little Star')." }
    },
    required: ["title", "lyrics", "tuneSuggestion"]
};


// --- API Functions ---

const generateWithSchema = async (prompt: string, schema: any, model = "gemini-2.5-flash", temperature = 0.8) => {
    try {
        const response = await ai.models.generateContent({
            model,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
                temperature,
            },
        });
        const jsonStr = response.text.trim();
        return JSON.parse(jsonStr);
    } catch (error) {
        console.error("Error generating content with schema:", error);
        throw new Error("Failed to generate content from AI. Please check your API key and try again.");
    }
};

export const generateGameCode = async (challengeText: string): Promise<GeneratedGameContent> => {
    const prompt = `
        You are an expert web game developer specializing in creating simple, fun, and engaging HTML5 games for young children (ages 4-7).
        Your task is to create a self-contained HTML game *fragment* based on the following challenge: "${challengeText}".

        **Game Requirements:**
        1.  **HTML Fragment ONLY:** The entire game (HTML, CSS, JavaScript) must be a single block of HTML code designed to be embedded directly into an iframe's srcdoc.
        2.  **NO Full Document:** Your response MUST NOT include \`<!DOCTYPE html>\`, \`<html>\`, \`<head>\`, or \`<body>\` tags. It must start with a \`<style>\` tag or the main game \`<div>\`.
        3.  **Fully Responsive:** The game MUST responsively fill its parent container. Use CSS with \`width: 100%; height: 100%\`, \`vh/vw\` units, and flexbox/grid. Avoid fixed \`px\` sizes for the main container. The game will be in a container with a roughly 4:5 aspect ratio.
        4.  **Self-Contained:** All CSS must be in a \`<style>\` tag and all JavaScript in a \`<script>\` tag. Use emojis or CSS shapes for graphics. NO external files, libraries, or images.
        5.  **Interactive & Playable:** The game must be interactive and respond to user input (clicks, taps, mouse movement). It should have a clear, simple goal (e.g., collect items, click a target), provide feedback (like a score), and have a simple win/lose or end state. It MUST NOT be a static, non-interactive animation.
        6.  **Kid-Friendly Theme:** The theme must be directly and obviously inspired by the challenge: "${challengeText}". It should be colorful, cheerful, and start immediately on load (no "start" button required).
        7.  **Required Structure:** The root element must be a single \`<div>\`. This root \`div\` MUST have a \`data-title\` attribute with a short, fun title for the game. Example: \`<div id="game-container" data-title="Broccoli Muncher">...</div>\`.

        **Crucial Output Format:**
        -   Respond with ONLY the raw HTML code for the game fragment.
        -   Do NOT include any other text, explanations, or markdown backticks (\`\`\`html ... \`\`\`) in your response.

        Now, generate the game fragment for the challenge: "${challengeText}".
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                temperature: 0.9, 
            },
        });

        const rawResponse = response.text.trim();
        let gameHtml = '';

        // New, more robust parsing logic.
        // 1. First, try to find a markdown block. This is a common wrapping.
        const htmlBlockRegex = /```(?:html)?\s*([\s\S]*?)\s*```/;
        const match = rawResponse.match(htmlBlockRegex);

        if (match && match[1]) {
            gameHtml = match[1].trim();
        } else {
            // 2. If no markdown, find the first opening tag. This handles conversational text.
            const firstTagIndex = rawResponse.indexOf('<');
            if (firstTagIndex !== -1) {
                gameHtml = rawResponse.substring(firstTagIndex).trim();
            }
        }
        
        if (!gameHtml) {
             throw new Error("AI failed to generate valid game code. The response was empty or malformed. Please try again.");
        }
        
        // Extract title from data-title attribute in the HTML
        const titleMatch = gameHtml.match(/data-title="([^"]*)"/i);
        const title = titleMatch && titleMatch[1] ? titleMatch[1] : `Game for: ${challengeText}`;

        return {
            type: ChildFacingContentType.VideoGame,
            title: title,
            htmlContent: gameHtml,
        };

    } catch (error) {
        console.error("Error generating game code:", error);
        throw new Error("Failed to generate a playable game from AI. Please try again.");
    }
};

export const generateExpertPlan = (challengeText: string): Promise<ExpertPlanContent> => 
    generateWithSchema(
        `You are a child development expert. Provide practical tips, a fun real-world activity, and a sample conversation script for a parent to help their young child with this challenge: "${challengeText}"`,
        expertPlanSchema,
        "gemini-2.5-flash",
        0.7
    );

export const generateParentGame = (challengeText: string): Promise<ParentGameIdeaContent> =>
    generateWithSchema(
        `You are a creative parent. Invent a simple, fun, real-world game for a parent to play with their child related to this challenge: "${challengeText}"`,
        parentGameSchema
    );

export const generateParentStory = (challengeText: string): Promise<ParentStoryContent> =>
    generateWithSchema(
        `You are a children's author. Write a short, simple, and encouraging story for a parent to read to their child about this challenge: "${challengeText}"`,
        parentStorySchema
    );

export const generateParentSong = (challengeText: string): Promise<ParentSongContent> =>
    generateWithSchema(
        `You are a children's songwriter. Write a simple, catchy song for a parent to sing to their child about this challenge: "${challengeText}"`,
        parentSongSchema
    );

export const generateComic = async (challengeText: string): Promise<ComicContent> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: `A single panel, kid-friendly comic strip about "${challengeText}". Style: simple, colorful, joyful, cartoonish, no text.`,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: '1:1',
            },
        });
        const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
        return {
            type: ChildFacingContentType.Comic,
            title: `A comic about ${challengeText}`,
            imageUrl: base64ImageBytes,
        };
    } catch (error) {
        console.error("Error generating comic:", error);
        throw new Error("Failed to generate comic from AI. Please check your API key and try again.");
    }
};

export const startVideoCartoonGeneration = async (challengeText: string): Promise<any> => {
    try {
        return await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: `A short (10-15 second), cute, silent cartoon for a young child about "${challengeText}". Style: Playful, colorful, simple 2D animation.`,
            config: {
                numberOfVideos: 1,
            }
        });
    } catch (error) {
        console.error("Error starting video generation:", error);
        throw new Error("Failed to start video generation. Please check your API key and try again.");
    }
};

export const checkVideoStatus = async (operation: any): Promise<any> => {
    try {
        return await ai.operations.getVideosOperation({ operation: operation });
    } catch (error) {
        console.error("Error checking video status:", error);
        // Return the original operation so polling doesn't break
        return operation;
    }
};