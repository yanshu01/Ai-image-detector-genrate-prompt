import { NextRequest, NextResponse } from "next/server";

import { detectAiImage } from "@/lib/sightengine/detect";

export const runtime = "nodejs";

interface DetectRequestBody {
  imageUrl?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body =
      (await request.json()) as DetectRequestBody;

    if (!body.imageUrl) {
      return NextResponse.json(
        {
          error: "Image URL is required.",
        },
        {
          status: 400,
        }
      );
    }

    let parsedUrl: URL;

    try {
      parsedUrl = new URL(body.imageUrl);
    } catch {
      return NextResponse.json(
        {
          error: "Invalid image URL.",
        },
        {
          status: 400,
        }
      );
    }

    if (parsedUrl.protocol !== "https:") {
      return NextResponse.json(
        {
          error: "Only HTTPS image URLs are allowed.",
        },
        {
          status: 400,
        }
      );
    }

    const result = await detectAiImage(
      body.imageUrl
    );

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("AI detection error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "AI detection failed.";

    const isRateLimit =
      message.toLowerCase().includes("rate") ||
      message.toLowerCase().includes("limit");

    return NextResponse.json(
      {
        error: isRateLimit
          ? "The detection service is busy. Please try again shortly."
          : message,
      },
      {
        status: isRateLimit ? 429 : 500,
      }
    );
  }
}