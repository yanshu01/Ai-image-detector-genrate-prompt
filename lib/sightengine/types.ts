export interface SightengineApiResponse {
  status?: string;

  type?: {
    ai_generated?: number;
  };

  error?: {
    code?: number;
    type?: string;
    message?: string;
  };
}

export interface DetectionResult {
  isAi: boolean;
  confidence: number;
  realConfidence: number;
  label: "AI Generated" | "Likely Real Photograph";
}