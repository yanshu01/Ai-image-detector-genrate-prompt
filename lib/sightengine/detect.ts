import type {
  DetectionResult,
  SightengineApiResponse,
} from "@/lib/sightengine/types";

const SIGHTENGINE_ENDPOINT =
  "https://api.sightengine.com/1.0/check.json";

export async function detectAiImage(
  imageUrl: string
): Promise<DetectionResult> {
  const apiUser = process.env.SIGHTENGINE_API_USER;
  const apiSecret = process.env.SIGHTENGINE_API_SECRET;

  if (!apiUser || !apiSecret) {
    throw new Error("Sightengine credentials are missing.");
  }

  const params = new URLSearchParams({
    url: imageUrl,
    models: "genai",
    api_user: apiUser,
    api_secret: apiSecret,
  });

  const response = await fetch(
    `${SIGHTENGINE_ENDPOINT}?${params.toString()}`,
    {
      method: "GET",
      cache: "no-store",
    }
  );

  const data =
    (await response.json()) as SightengineApiResponse;

  if (!response.ok || data.status === "failure") {
    throw new Error(
      data.error?.message ||
        "Sightengine detection failed."
    );
  }

  const aiScore = data.type?.ai_generated;

  if (typeof aiScore !== "number") {
    throw new Error(
      "Sightengine returned an invalid detection response."
    );
  }

  const confidence = Math.min(
    Math.max(aiScore, 0),
    1
  );

  return {
    isAi: confidence >= 0.5,
    confidence,
    realConfidence: 1 - confidence,
    label:
      confidence >= 0.5
        ? "AI Generated"
        : "Likely Real Photograph",
  };
}