export type ImageGenerationModel =
  | "chatgpt"
  | "gemini"
  | "midjourney"
  | "stable-diffusion"
  | "flux"
  | "leonardo"
  | "generic";

export interface GenerationModelOption {
  id: ImageGenerationModel;
  name: string;
  description: string;
}

export const GENERATION_MODELS: GenerationModelOption[] = [
  {
    id: "chatgpt",
    name: "ChatGPT Image Generation",
    description:
      "Natural and detailed instructions for OpenAI image generation.",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    description:
      "Structured visual instructions with subject, style, and composition.",
  },
  {
    id: "midjourney",
    name: "Midjourney",
    description:
      "Art-focused prompts with visual style and optional parameters.",
  },
  {
    id: "stable-diffusion",
    name: "Stable Diffusion",
    description:
      "Positive and negative prompts with detailed visual keywords.",
  },
  {
    id: "flux",
    name: "FLUX",
    description:
      "Natural prompts with detailed composition and spatial relationships.",
  },
  {
    id: "leonardo",
    name: "Leonardo AI",
    description:
      "Detailed creative prompts for commercial image generation.",
  },
  {
    id: "generic",
    name: "Generic Prompt",
    description:
      "A balanced prompt that works with most image-generation tools.",
  },
];