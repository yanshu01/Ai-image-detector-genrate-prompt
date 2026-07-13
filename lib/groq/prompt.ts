import { groq } from "@/lib/groq/client";
import type { ImageGenerationModel } from "@/types/generation";

interface GeneratePromptOptions {
  imageUrl: string;
  targetModel: ImageGenerationModel;
}

export async function generatePromptFromImage({
  imageUrl,
  targetModel,
}: GeneratePromptOptions): Promise<string> {
  const model =
    process.env.GROQ_VISION_MODEL ||
    "meta-llama/llama-4-maverick-17b-128e-instruct";

  const modelInstructions = getModelInstructions(targetModel);

  const completion = await groq.chat.completions.create({
    model,
    temperature: 0.3,
    max_completion_tokens: 500,
    messages: [
      {
        role: "system",
        content: `You are an expert image analyst and AI image-prompt engineer.

Analyze the supplied image carefully. Describe only what is visibly present. Do not invent the subject's gender, clothing, background, ethnicity, objects, lighting, or environment.

Create a detailed prompt optimized for ${targetModel}.

${modelInstructions}

Include:
- Main subject
- Clothing and appearance
- Pose and facial expression
- Background and environment
- Other visible objects or animals
- Composition and camera framing
- Lighting
- Colors
- Depth of field
- Mood
- Texture and photographic style

Return only the final image-generation prompt. Do not include explanations.`,
      },
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "Analyze this image and create an accurate, detailed image-generation prompt based only on what is visible.",
          },
          {
            type: "image_url",
            image_url: {
              url: imageUrl,
            },
          },
        ],
      },
    ],
  });

  const prompt =
    completion.choices[0]?.message?.content?.trim();

  if (!prompt) {
    throw new Error("Groq returned an empty prompt.");
  }

  return prompt;
}

function getModelInstructions(
  targetModel: ImageGenerationModel
): string {
  switch (targetModel) {
    case "midjourney":
      return `
Write a visually rich Midjourney-style prompt.
Use descriptive comma-separated visual details.
Add one suitable aspect ratio parameter at the end.
`;

    case "stable-diffusion":
      return `
Return:
Positive Prompt:
Negative Prompt:

The negative prompt should mention blur, low quality, distortion, text, watermark, malformed anatomy, and unwanted artifacts.
`;

    case "chatgpt":
      return `
Write a natural instruction beginning with "Create".
Do not add command parameters.
`;

    case "gemini":
      return `
Write a structured natural-language request with clear subject placement, lighting, colors, environment, and style.
`;

    case "flux":
      return `
Use precise natural language describing spatial relationships, materials, lighting direction, texture, camera perspective, and atmosphere.
`;

    case "leonardo":
      return `
Write a detailed commercial image-generation prompt including art direction, framing, lighting, mood, texture, and visual quality.
`;

    default:
      return `
Write a balanced prompt compatible with most image-generation tools.
`;
  }
}