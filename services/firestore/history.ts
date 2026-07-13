import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firebase/client";
import type { GenerationHistoryItem } from "@/types/history";

const COLLECTION_NAME = "generations";

export async function getGenerationHistory(
  userId: string,
  itemLimit = 20
): Promise<GenerationHistoryItem[]> {
  if (!userId) {
    return [];
  }

  const historyQuery = query(
    collection(db, COLLECTION_NAME),
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
    limit(itemLimit)
  );

  const snapshot = await getDocs(historyQuery);

  return snapshot.docs.map((document) => {
    const data = document.data();

    return {
      id: document.id,
      userId: data.userId ?? "",
      email: data.email ?? null,
      image1Url: data.image1Url ?? "",
      image2Url: data.image2Url ?? null,
      detectionResult: data.detectionResult ?? "Unknown",
      confidence:
        typeof data.confidence === "number"
          ? data.confidence
          : 0,
      targetModel: data.targetModel ?? "generic",
      generatedPrompt: data.generatedPrompt ?? "",
      createdAt: data.createdAt ?? null,
    } as GenerationHistoryItem;
  });
}

export async function deleteGenerationHistoryItem(
  generationId: string
): Promise<void> {
  if (!generationId) {
    throw new Error("Generation ID is required.");
  }

  await deleteDoc(
    doc(db, COLLECTION_NAME, generationId)
  );
}