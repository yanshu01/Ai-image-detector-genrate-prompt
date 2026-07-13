"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Copy,
  LoaderCircle,
  Trash2,
} from "lucide-react";
import {
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/context/AuthContext";

import {
  deleteGenerationHistoryItem,
  getGenerationHistory,
} from "@/services/firestore/history";

import type { GenerationHistoryItem } from "@/types/history";

export default function HistoryPage() {
  const router = useRouter();

  const {
    user,
    loading,
  } = useAuth();

  const [items, setItems] = useState<
    GenerationHistoryItem[]
  >([]);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) {
      return;
    }

    async function loadHistory() {
      try {
        setIsLoading(true);
        setError("");

        const history =
          await getGenerationHistory(
            user.uid,
            50
          );

        setItems(history);
      } catch (historyError) {
        console.error(
          "History error:",
          historyError
        );

        setError(
          "History could not be loaded."
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadHistory();
  }, [user]);

  async function handleDelete(
    itemId: string
  ) {
    const confirmed = window.confirm(
      "Delete this history item?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteGenerationHistoryItem(
        itemId
      );

      setItems((current) =>
        current.filter(
          (item) => item.id !== itemId
        )
      );
    } catch (deleteError) {
      console.error(
        "Delete failed:",
        deleteError
      );

      setError(
        "The history item could not be deleted."
      );
    }
  }

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950">
        <LoaderCircle className="h-10 w-10 animate-spin text-violet-400" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to dashboard
            </Link>

            <h1 className="mt-5 text-3xl font-bold sm:text-4xl">
              Generation History
            </h1>

            <p className="mt-2 text-slate-400">
              Review and reuse your previous
              prompts.
            </p>
          </div>

          <p className="text-sm text-slate-500">
            {items.length} saved generations
          </p>
        </div>

        {error && (
          <p className="mt-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </p>
        )}

        {isLoading ? (
          <div className="flex min-h-96 items-center justify-center">
            <LoaderCircle className="h-9 w-9 animate-spin text-violet-400" />
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-white/10 p-14 text-center">
            <h2 className="text-xl font-semibold">
              No saved generations
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Generate your first prompt from the
              dashboard.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article
                key={item.id}
                className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]"
              >
                <div className="grid grid-cols-2">
                  <HistoryThumbnail
                    imageUrl={item.image1Url}
                    label="Scene"
                  />

                  <HistoryThumbnail
                    imageUrl={item.image2Url}
                    label="Person"
                  />
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-semibold">
                      {formatModelName(
                        item.targetModel
                      )}
                    </p>

                    <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
                      {Math.round(
                        item.confidence * 100
                      )}
                      % AI
                    </span>
                  </div>

                  <p className="mt-4 line-clamp-5 text-sm leading-6 text-slate-400">
                    {item.generatedPrompt}
                  </p>

                  <div className="mt-5 flex gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        navigator.clipboard.writeText(
                          item.generatedPrompt
                        )
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 py-3 text-sm font-semibold transition hover:bg-violet-400"
                    >
                      <Copy className="h-4 w-4" />
                      Copy
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleDelete(item.id)
                      }
                      className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-red-300 transition hover:bg-red-500/20"
                      aria-label="Delete generation"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

interface HistoryThumbnailProps {
  imageUrl: string | null;
  label: string;
}

function HistoryThumbnail({
  imageUrl,
  label,
}: HistoryThumbnailProps) {
  return (
    <div className="relative aspect-square bg-slate-900">
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={label}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-xs text-slate-600">
          No image
        </div>
      )}

      <span className="absolute bottom-2 left-2 rounded-lg bg-black/60 px-2 py-1 text-[10px] backdrop-blur">
        {label}
      </span>
    </div>
  );
}

function formatModelName(
  model: string
): string {
  const names: Record<string, string> = {
    chatgpt: "ChatGPT",
    gemini: "Google Gemini",
    midjourney: "Midjourney",
    "stable-diffusion": "Stable Diffusion",
    flux: "FLUX",
    leonardo: "Leonardo AI",
    generic: "Generic",
  };

  return names[model] ?? model;
}