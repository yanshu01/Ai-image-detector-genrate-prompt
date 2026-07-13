import { NextRequest, NextResponse } from "next/server";

import { generatePromptFromImage } from "@/lib/groq/prompt";
import type { ImageGenerationModel } from "@/types/generation";

export const runtime = "nodejs";

interface GenerateRequestBody {
  image1Url?: string;
  image2Url?: string | null;
  targetModel?: ImageGenerationModel;
}

const SUPPORTED_MODELS: ImageGenerationModel[] = [
  "chatgpt",
  "gemini",
  "midjourney",
  "stable-diffusion",
  "flux",
  "leonardo",
  "generic",
];

export async function POST(request: NextRequest) {
  try {
    const body =
      (await request.json()) as GenerateRequestBody;

    const {
      image1Url,
      image2Url = null,
      targetModel,
    } = body;

    if (!image1Url) {
      return NextResponse.json(
        { error: "Primary image URL is required." },
        { status: 400 }
      );
    }

    if (!targetModel) {
      return NextResponse.json(
        {
          error:
            "Please select an image-generation model.",
        },
        { status: 400 }
      );
    }

    if (!SUPPORTED_MODELS.includes(targetModel)) {
      return NextResponse.json(
        { error: "Unsupported target model." },
        { status: 400 }
      );
    }

    const parsedUrl = new URL(image1Url);

    if (
      parsedUrl.protocol !== "https:" ||
      parsedUrl.hostname !== "res.cloudinary.com"
    ) {
      return NextResponse.json(
        {
          error:
            "Only valid Cloudinary HTTPS image URLs are allowed.",
        },
        { status: 400 }
      );
    }

    const generatedPrompt =
      await generatePromptFromImage({
        imageUrl: image1Url,
        targetModel,
      });

    return NextResponse.json({
      success: true,
      image1Url,
      image2Url,
      targetModel,
      generatedPrompt,
    });
  } catch (error) {
    console.error("Prompt generation error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Prompt generation failed.";

    const lowerMessage = message.toLowerCase();

    if (
      lowerMessage.includes("429") ||
      lowerMessage.includes("rate limit")
    ) {
      return NextResponse.json(
        {
          error:
            "The prompt service is busy. Please try again shortly.",
        },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}