import type { Timestamp } from "firebase/firestore";
import type { ImageGenerationModel } from "@/types/generation";

export interface GenerationHistoryItem {
  id: string;
  userId: string;
  email: string | null;
  image1Url: string;
  image2Url: string | null;
  detectionResult: string;
  confidence: number;
  targetModel: ImageGenerationModel;
  generatedPrompt: string;
  createdAt: Timestamp | null;
}