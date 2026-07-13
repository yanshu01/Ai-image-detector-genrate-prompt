"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";

import {
  GENERATION_MODELS,
  type ImageGenerationModel,
} from "@/types/generation";

interface ModelSelectionModalProps {
  isOpen: boolean;
  selectedModel: ImageGenerationModel | null;
  onSelect: (model: ImageGenerationModel) => void;
  onContinue: () => void;
  onClose: () => void;
  isGenerating?: boolean;
}

export default function ModelSelectionModal({
  isOpen,
  selectedModel,
  onSelect,
  onContinue,
  onClose,
  isGenerating = false,
}: ModelSelectionModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="model-selection-title"
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-950 p-6 text-white shadow-2xl sm:p-8"
            initial={{
              opacity: 0,
              scale: 0.95,
              y: 20,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              scale: 0.95,
              y: 20,
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-violet-400">
                  Prompt configuration
                </p>

                <h2
                  id="model-selection-title"
                  className="mt-2 text-2xl font-bold"
                >
                  Which model will generate the image?
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  We will format the prompt specifically for the selected
                  image-generation model.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={isGenerating}
                aria-label="Close model selection"
                className="rounded-xl border border-white/10 p-2 text-slate-400 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {GENERATION_MODELS.map((model) => {
                const isSelected = selectedModel === model.id;

                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => onSelect(model.id)}
                    disabled={isGenerating}
                    className={[
                      "relative rounded-2xl border p-4 text-left transition",
                      isSelected
                        ? "border-violet-400 bg-violet-500/10"
                        : "border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]",
                      isGenerating ? "cursor-not-allowed opacity-60" : "",
                    ].join(" ")}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">
                          {model.name}
                        </h3>

                        <p className="mt-2 text-sm leading-5 text-slate-400">
                          {model.description}
                        </p>
                      </div>

                      {isSelected && (
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500">
                          <Check className="h-4 w-4" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={isGenerating}
                className="rounded-xl border border-white/10 px-5 py-3 font-medium transition hover:bg-white/10 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={onContinue}
                disabled={!selectedModel || isGenerating}
                className="rounded-xl bg-violet-500 px-5 py-3 font-semibold transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isGenerating
                  ? "Generating prompt..."
                  : "Generate Prompt"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}