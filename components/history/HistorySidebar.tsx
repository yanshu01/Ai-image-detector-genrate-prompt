"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Clock3,
  History,
  ImageIcon,
  LoaderCircle,
} from "lucide-react";

import type { GenerationHistoryItem } from "@/types/history";

interface HistorySidebarProps {
  items: GenerationHistoryItem[];
  isLoading: boolean;
  selectedId?: string | null;
  onSelect: (
    item: GenerationHistoryItem
  ) => void;
}

export default function HistorySidebar({
  items,
  isLoading,
  selectedId = null,
  onSelect,
}: HistorySidebarProps) {
  return (
    <aside className="flex h-full flex-col border-r border-white/10 bg-slate-950/90">
      <div className="border-b border-white/10 px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
            <History className="h-5 w-5" />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              Recent History
            </h2>

            <p className="text-xs text-slate-500">
              Your latest prompt generations
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {isLoading ? (
          <div className="flex min-h-48 items-center justify-center">
            <LoaderCircle className="h-7 w-7 animate-spin text-violet-400" />
          </div>
        ) : items.length === 0 ? (
          <div className="mx-2 mt-6 rounded-2xl border border-dashed border-white/10 p-6 text-center">
            <ImageIcon className="mx-auto h-8 w-8 text-slate-600" />

            <p className="mt-3 text-sm font-medium text-slate-300">
              No history yet
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Generated prompts will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const isSelected =
                selectedId === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelect(item)}
                  className={[
                    "w-full rounded-2xl border p-3 text-left transition",
                    isSelected
                      ? "border-violet-400/60 bg-violet-500/10"
                      : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]",
                  ].join(" ")}
                >
                  <div className="flex gap-3">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-900">
                      {item.image1Url ? (
                        <Image
                          src={item.image1Url}
                          alt="Generation history"
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <ImageIcon className="h-5 w-5 text-slate-600" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-white">
                          {formatModelName(
                            item.targetModel
                          )}
                        </p>

                        <span className="shrink-0 rounded-full bg-white/5 px-2 py-1 text-[10px] font-medium text-slate-400">
                          {Math.round(
                            item.confidence * 100
                          )}
                          %
                        </span>
                      </div>

                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">
                        {item.generatedPrompt ||
                          "No prompt available"}
                      </p>

                      <div className="mt-2 flex items-center gap-1 text-[10px] text-slate-600">
                        <Clock3 className="h-3 w-3" />
                        {formatDate(item)}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/history"
          className="flex w-full items-center justify-center rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
        >
          View all history
        </Link>
      </div>
    </aside>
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

function formatDate(
  item: GenerationHistoryItem
): string {
  if (!item.createdAt) {
    return "Just now";
  }

  return item.createdAt
    .toDate()
    .toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
}