"use client";

import Image from "next/image";
import {
  Check,
  Copy,
  X,
} from "lucide-react";
import { useState } from "react";

import type { GenerationHistoryItem } from "@/types/history";

interface HistoryDetailProps {
  item: GenerationHistoryItem;
  onClose: () => void;
}

export default function HistoryDetail({
  item,
  onClose,
}: HistoryDetailProps) {
  const [copied, setCopied] =
    useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(
      item.generatedPrompt
    );

    setCopied(true);

    window.setTimeout(() => {
      setCopied(false);
    }, 1800);
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-400">
            History result
          </p>

          <h2 className="mt-2 text-2xl font-bold text-white">
            Previous Generation
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close history result"
          className="rounded-xl border border-white/10 p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <HistoryImage
          title="Target Scene"
          imageUrl={item.image1Url}
        />

        <HistoryImage
          title="Person Reference"
          imageUrl={item.image2Url}
        />
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <DetailValue
          label="Model"
          value={formatModelName(
            item.targetModel
          )}
        />

        <DetailValue
          label="Detection"
          value={item.detectionResult}
        />

        <DetailValue
          label="AI confidence"
          value={`${Math.round(
            item.confidence * 100
          )}%`}
        />
      </div>

      <div className="mt-6">
        <label className="text-sm font-medium text-white">
          Generated Prompt
        </label>

        <textarea
          readOnly
          value={item.generatedPrompt}
          rows={9}
          className="mt-3 w-full resize-none rounded-2xl border border-white/10 bg-slate-900 p-4 text-sm leading-7 text-slate-200 outline-none"
        />
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className="mt-4 flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 font-semibold text-white transition hover:bg-violet-400"
      >
        {copied ? (
          <>
            <Check className="h-5 w-5" />
            Copied
          </>
        ) : (
          <>
            <Copy className="h-5 w-5" />
            Copy Prompt
          </>
        )}
      </button>
    </div>
  );
}

interface HistoryImageProps {
  title: string;
  imageUrl: string | null;
}

function HistoryImage({
  title,
  imageUrl,
}: HistoryImageProps) {
  return (
    <div>
      <p className="mb-2 text-sm text-slate-400">
        {title}
      </p>

      <div className="relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-600">
            No image
          </div>
        )}
      </div>
    </div>
  );
}

interface DetailValueProps {
  label: string;
  value: string;
}

function DetailValue({
  label,
  value,
}: DetailValueProps) {
  return (
    <div className="rounded-xl bg-white/[0.04] p-4">
      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold text-white">
        {value}
      </p>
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