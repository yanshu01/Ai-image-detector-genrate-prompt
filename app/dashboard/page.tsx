"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clipboard,
  LoaderCircle,
  ScanSearch,
  Upload,
} from "lucide-react";

import {
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

import UploadZone from "@/components/upload/UploadZone";
import HistorySidebar from "@/components/history/HistorySidebar";
import HistoryDetail from "@/components/history/HistoryDetail";
import { useAuth } from "@/context/AuthContext";
import { useUpload } from "@/hooks/useUpload";
import { db } from "@/lib/firebase/client";
import type { ImageGenerationModel } from "@/types/generation";
import { getGenerationHistory } from "@/services/firestore/history";
import type { GenerationHistoryItem } from "@/types/history";

interface DetectionResult {
  isAi: boolean;
  confidence: number;
  realConfidence: number;
  label: string;
}

export default function DashboardPage() {
  const router = useRouter();

  const { user, loading, logout } = useAuth();

  // Image 1 (target scene) states
  const [targetSceneFile, setTargetSceneFile] =
    useState<File | null>(null);

  const [targetSceneImageUrl, setTargetSceneImageUrl] =
    useState<string | null>(null);

  // Image 2 (person reference) states
  const [personReferenceFile, setPersonReferenceFile] =
    useState<File | null>(null);

  const [
    personReferenceImageUrl,
    setPersonReferenceImageUrl,
  ] = useState<string | null>(null);

  // Separate upload hooks per image
  const targetUpload = useUpload();
  const personUpload = useUpload();

  // Authentication state
  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  // Detection states
  const [detectionResult, setDetectionResult] =
    useState<DetectionResult | null>(null);

  const [isDetecting, setIsDetecting] =
    useState(false);

  const [detectionError, setDetectionError] =
    useState("");

  // Prompt-generation states
  const [selectedModel, setSelectedModel] =
    useState<ImageGenerationModel | null>(null);

  const [isModelModalOpen, setIsModelModalOpen] =
    useState(false);

  const [generatedPrompt, setGeneratedPrompt] =
    useState("");

  const [isGenerating, setIsGenerating] =
    useState(false);

  const [generationError, setGenerationError] =
    useState("");

  const [copySuccess, setCopySuccess] =
    useState(false);

  // History sidebar states
  const [historyItems, setHistoryItems] =
    useState<GenerationHistoryItem[]>([]);

  const [
    selectedHistoryItem,
    setSelectedHistoryItem,
  ] = useState<GenerationHistoryItem | null>(null);

  const [isHistoryLoading, setIsHistoryLoading] =
    useState(true);

  const [historyError, setHistoryError] =
    useState("");

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  // Load history — declared before any early return so hook order
  // stays identical across every render.
  useEffect(() => {
    if (!user) {
      setHistoryItems([]);
      setIsHistoryLoading(false);
      setHistoryError("");
      return;
    }

    let isActive = true;

    async function loadHistory() {
      try {
        setIsHistoryLoading(true);
        setHistoryError("");

        const items = await getGenerationHistory(
          user.uid,
          8
        );

        if (isActive) {
          setHistoryItems(items);
        }
      } catch (error) {
        console.error(
          "History loading failed:",
          error
        );

        if (isActive) {
          setHistoryError(
            error instanceof Error
              ? error.message
              : "Failed to load history."
          );
        }
      } finally {
        if (isActive) {
          setIsHistoryLoading(false);
        }
      }
    }

    void loadHistory();

    return () => {
      isActive = false;
    };
  }, [user]);

  function handleTargetSceneSelect(
    file: File | null
  ) {
    setTargetSceneFile(file);
    setTargetSceneImageUrl(null);

    setDetectionResult(null);
    setDetectionError("");
    setGeneratedPrompt("");

    targetUpload.resetUpload();
  }

  function handlePersonReferenceSelect(
    file: File | null
  ) {
    setPersonReferenceFile(file);
    setPersonReferenceImageUrl(null);
    setGeneratedPrompt("");

    personUpload.resetUpload();
  }

  async function handleTargetSceneUpload() {
    if (!targetSceneFile || !user) {
      return;
    }

    setTargetSceneImageUrl(null);

    const result = await targetUpload.uploadImage(
      targetSceneFile,
      user.uid,
      "image1"
    );

    if (result) {
      setTargetSceneImageUrl(result.secureUrl);
    }
  }

  async function handlePersonReferenceUpload() {
    if (!personReferenceFile || !user) {
      return;
    }

    setPersonReferenceImageUrl(null);

    const result = await personUpload.uploadImage(
      personReferenceFile,
      user.uid,
      "image2"
    );

    if (result) {
      setPersonReferenceImageUrl(
        result.secureUrl
      );
    }
  }

  async function handleDetection() {
    if (!targetSceneImageUrl) {
      return;
    }

    try {
      setIsDetecting(true);
      setDetectionError("");
      setDetectionResult(null);

      const response = await fetch("/api/detect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageUrl: targetSceneImageUrl,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "AI detection failed."
        );
      }

      setDetectionResult({
        isAi: data.isAi,
        confidence: data.confidence,
        realConfidence: data.realConfidence,
        label: data.label,
      });
    } catch (error) {
      setDetectionError(
        error instanceof Error
          ? error.message
          : "AI detection failed."
      );
    } finally {
      setIsDetecting(false);
    }
  }

  async function handleGeneratePrompt() {
    if (!user) {
      setGenerationError("You must be logged in.");
      return;
    }

    if (!targetSceneImageUrl) {
      setGenerationError(
        "Please upload the target scene image."
      );
      return;
    }

    if (!personReferenceImageUrl) {
      setGenerationError(
        "Please upload the person reference image."
      );
      return;
    }

    if (!selectedModel) {
      setGenerationError(
        "Please select a generation model."
      );
      return;
    }

    try {
      setIsGenerating(true);
      setGenerationError("");
      setGeneratedPrompt("");

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image1Url: targetSceneImageUrl,
          image2Url: personReferenceImageUrl,
          targetModel: selectedModel,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Prompt generation failed."
        );
      }

      if (
        typeof data.generatedPrompt !== "string" ||
        !data.generatedPrompt.trim()
      ) {
        throw new Error(
          "The API returned an empty prompt."
        );
      }

      setGeneratedPrompt(data.generatedPrompt);

      // Stop loading immediately after receiving the prompt.
      setIsGenerating(false);

      // Save history separately so it cannot keep the button loading.
      try {
        await addDoc(
          collection(db, "generations"),
          {
            userId: user.uid,
            email: user.email,
            image1Url: targetSceneImageUrl,
            image2Url: personReferenceImageUrl,
            detectionResult:
              detectionResult?.label ?? "Unknown",
            confidence:
              detectionResult?.confidence ?? 0,
            targetModel: selectedModel,
            generatedPrompt:
              data.generatedPrompt,
            createdAt: serverTimestamp(),
          }
        );
      } catch (saveError) {
        console.error(
          "Firestore history save failed:",
          saveError
        );
      }
    } catch (error) {
      setGenerationError(
        error instanceof Error
          ? error.message
          : "Prompt generation failed."
      );
    } finally {
      // This always runs, whether generation succeeds or fails.
      setIsGenerating(false);
    }
  }

  async function handleCopyPrompt() {
    if (!generatedPrompt) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        generatedPrompt
      );

      setCopySuccess(true);

      window.setTimeout(() => {
        setCopySuccess(false);
      }, 2000);
    } catch {
      setGenerationError(
        "Unable to copy the prompt."
      );
    }
  }

  async function handleLogout() {
    try {
      setIsLoggingOut(true);
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error(
        "Logout failed:",
        error
      );
      setIsLoggingOut(false);
    }
  }

  const confidencePercentage = detectionResult
    ? Math.round(
        detectionResult.confidence * 100
      )
    : 0;

  const realConfidencePercentage =
    detectionResult
      ? Math.round(
          detectionResult.realConfidence * 100
        )
      : 0;

  if (loading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950">
        <LoaderCircle className="h-10 w-10 animate-spin text-white" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/80 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <h1 className="font-semibold">
              AI Image Detector
            </h1>

            <p className="text-sm text-slate-400">
              Upload, analyse and generate
              image prompts
            </p>
          </div>

          <div className="flex items-center gap-4">
            {user.photoURL && (
              <Image
                src={user.photoURL}
                alt={
                  user.displayName ?? "User"
                }
                width={40}
                height={40}
                className="rounded-full"
              />
            )}

            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">
                {user.displayName ?? "User"}
              </p>

              <p className="text-xs text-slate-400">
                {user.email}
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoggingOut
                ? "Logging out..."
                : "Logout"}
            </button>
          </div>
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-73px)] lg:grid-cols-[280px_1fr]">
        <div className="hidden lg:block">
          {historyError && (
            <p className="m-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
              {historyError}
            </p>
          )}

          <HistorySidebar
            items={historyItems}
            isLoading={isHistoryLoading}
            selectedId={
              selectedHistoryItem?.id ?? null
            }
            onSelect={setSelectedHistoryItem}
          />
        </div>

        <div className="min-w-0 px-5 py-8 sm:px-8">
          {selectedHistoryItem ? (
            <HistoryDetail
              item={selectedHistoryItem}
              onClose={() =>
                setSelectedHistoryItem(null)
              }
            />
          ) : (
            <>
              <section className="mx-auto max-w-5xl px-6 py-14">
                <div className="mb-8 text-center">
                  <p className="text-sm font-medium uppercase tracking-[0.25em] text-blue-400">
                    Step 1
                  </p>

                  <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
                    Upload your images
                  </h2>

                  <p className="mx-auto mt-3 max-w-2xl text-slate-400">
                    Upload a target scene and a person
                    reference. Both are uploaded securely
                    to Cloudinary.
                  </p>
                </div>

                <div className="grid gap-8 lg:grid-cols-2">
                  {/* Image 1 */}
                  <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-2xl sm:p-7">
                    <div className="mb-5">
                      <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-400">
                        Image 1
                      </p>

                      <h3 className="mt-2 text-2xl font-bold">
                        Target Scene and Style
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        Upload the image whose pose, outfit,
                        background, lighting, composition and
                        photographic mood you want to recreate.
                      </p>
                    </div>

                    <UploadZone
                      label="Upload Target Scene"
                      description="This image controls the pose, clothing style, background, lighting and visual treatment."
                      disabled={targetUpload.isUploading}
                      onFileSelect={handleTargetSceneSelect}
                    />

                    {targetSceneFile && (
                      <button
                        type="button"
                        onClick={handleTargetSceneUpload}
                        disabled={
                          targetUpload.isUploading ||
                          Boolean(targetSceneImageUrl)
                        }
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-500 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {targetUpload.isUploading
                          ? "Uploading Image 1..."
                          : targetSceneImageUrl
                            ? "Image 1 Uploaded"
                            : "Upload Target Scene"}
                      </button>
                    )}

                    {targetUpload.isUploading && (
                      <UploadProgress
                        progress={targetUpload.uploadProgress}
                      />
                    )}

                    {targetUpload.uploadError && (
                      <UploadError
                        message={targetUpload.uploadError}
                      />
                    )}

                    {targetSceneImageUrl && (
                      <UploadSuccess
                        title="Target scene uploaded"
                        description="Image 1 is ready for AI detection."
                      />
                    )}

                    {targetSceneImageUrl && (
                      <button
                        type="button"
                        onClick={handleDetection}
                        disabled={
                          isDetecting ||
                          isGenerating
                        }
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3.5 font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isDetecting ? (
                          <>
                            <LoaderCircle className="h-5 w-5 animate-spin" />
                            Detecting image...
                          </>
                        ) : (
                          <>
                            <ScanSearch className="h-5 w-5" />
                            Detect AI Image
                          </>
                        )}
                      </button>
                    )}

                    {detectionError && (
                      <UploadError message={detectionError} />
                    )}

                    {detectionResult && (
                      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                        <div className="flex items-center justify-between gap-4">
                          <div>
                            <p className="text-sm text-slate-400">
                              Detection result
                            </p>

                            <h4 className="mt-1 text-xl font-semibold">
                              {detectionResult.label}
                            </h4>
                          </div>

                          <p className="text-2xl font-bold">
                            {confidencePercentage}%
                          </p>
                        </div>

                        <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-violet-500 transition-all duration-500"
                            style={{
                              width: `${confidencePercentage}%`,
                            }}
                          />
                        </div>

                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                          <div className="rounded-xl bg-slate-900/70 p-4">
                            <p className="text-sm text-slate-400">
                              AI confidence
                            </p>

                            <p className="mt-1 text-lg font-semibold">
                              {confidencePercentage}%
                            </p>
                          </div>

                          <div className="rounded-xl bg-slate-900/70 p-4">
                            <p className="text-sm text-slate-400">
                              Real confidence
                            </p>

                            <p className="mt-1 text-lg font-semibold">
                              {realConfidencePercentage}%
                            </p>
                          </div>
                        </div>

                        <p className="mt-4 text-sm text-slate-400">
                          This result is an estimate and
                          should not be considered
                          definitive proof.
                        </p>
                      </div>
                    )}
                  </section>

                  {/* Image 2 */}
                  <section className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-5 shadow-2xl sm:p-7">
                    <div className="mb-5">
                      <p className="text-sm font-medium uppercase tracking-[0.2em] text-violet-400">
                        Image 2
                      </p>

                      <h3 className="mt-2 text-2xl font-bold">
                        Person Reference
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-slate-400">
                        Upload the person who should appear in the
                        final image. This image provides the face,
                        hairstyle and visible appearance reference.
                      </p>
                    </div>

                    <UploadZone
                      label="Upload Person Reference"
                      description="This person will become the subject in the final generated image."
                      disabled={personUpload.isUploading}
                      onFileSelect={handlePersonReferenceSelect}
                    />

                    {personReferenceFile && (
                      <button
                        type="button"
                        onClick={handlePersonReferenceUpload}
                        disabled={
                          personUpload.isUploading ||
                          Boolean(personReferenceImageUrl)
                        }
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3.5 font-semibold text-white transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {personUpload.isUploading
                          ? "Uploading Image 2..."
                          : personReferenceImageUrl
                            ? "Image 2 Uploaded"
                            : "Upload Person Reference"}
                      </button>
                    )}

                    {personUpload.isUploading && (
                      <UploadProgress
                        progress={personUpload.uploadProgress}
                      />
                    )}

                    {personUpload.uploadError && (
                      <UploadError
                        message={personUpload.uploadError}
                      />
                    )}

                    {personReferenceImageUrl && (
                      <UploadSuccess
                        title="Person reference uploaded"
                        description="Image 2 is ready for prompt generation."
                      />
                    )}
                  </section>
                </div>

                {detectionResult && (
                  <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                    <p className="text-sm font-medium uppercase tracking-[0.2em] text-violet-400">
                      Step 2
                    </p>

                    <h3 className="mt-2 text-xl font-semibold">
                      Select a generation model
                    </h3>

                    <p className="mt-2 text-sm text-slate-400">
                      The generated prompt will be
                      optimized for the selected model.
                    </p>

                    <select
                      value={selectedModel ?? ""}
                      onChange={(event) => {
                        setSelectedModel(
                          event.target.value
                            ? (event.target
                                .value as ImageGenerationModel)
                            : null
                        );

                        setGenerationError("");
                        setGeneratedPrompt("");
                      }}
                      disabled={isGenerating}
                      className="mt-4 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none focus:border-violet-500 disabled:opacity-50"
                    >
                      <option value="">
                        Select a model
                      </option>

                      <option value="gemini">
                        Google Gemini
                      </option>

                      <option value="midjourney">
                        Midjourney
                      </option>

                      <option value="dall-e">
                        DALL-E
                      </option>

                      <option value="stable-diffusion">
                        Stable Diffusion
                      </option>
                    </select>

                    <button
                      type="button"
                      onClick={handleGeneratePrompt}
                      disabled={
                        isGenerating ||
                        !targetSceneImageUrl ||
                        !personReferenceImageUrl ||
                        !selectedModel
                      }
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3.5 font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isGenerating ? (
                        <>
                          <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                          Generating prompt...
                        </>
                      ) : (
                        "Generate Prompt"
                      )}
                    </button>
                  </div>
                )}

                {generationError && (
                  <p className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                    {generationError}
                  </p>
                )}

                {generatedPrompt && (
                  <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                    <h3 className="text-lg font-semibold">
                      Generated Prompt
                    </h3>

                    <textarea
                      value={generatedPrompt}
                      onChange={(event) =>
                        setGeneratedPrompt(
                          event.target.value
                        )
                      }
                      rows={8}
                      className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-slate-900 p-4 text-sm leading-6 text-white outline-none focus:border-violet-500"
                    />

                    <button
                      type="button"
                      onClick={handleCopyPrompt}
                      className="mt-4 flex items-center gap-2 rounded-xl bg-violet-500 px-5 py-3 font-semibold text-white transition hover:bg-violet-400"
                    >
                      {copySuccess ? (
                        <>
                          <CheckCircle2 className="h-5 w-5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Clipboard className="h-5 w-5" />
                          Copy Prompt
                        </>
                      )}
                    </button>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

interface UploadProgressProps {
  progress: number;
}

function UploadProgress({
  progress,
}: UploadProgressProps) {
  return (
    <div className="mt-5">
      <div className="mb-2 flex justify-between text-sm">
        <span className="text-slate-400">
          Upload progress
        </span>

        <span className="font-medium text-white">
          {progress}%
        </span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-blue-500 transition-all duration-300"
          style={{
            width: `${progress}%`,
          }}
        />
      </div>
    </div>
  );
}

interface UploadErrorProps {
  message: string;
}

function UploadError({
  message,
}: UploadErrorProps) {
  return (
    <p className="mt-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
      {message}
    </p>
  );
}

interface UploadSuccessProps {
  title: string;
  description: string;
}

function UploadSuccess({
  title,
  description,
}: UploadSuccessProps) {
  return (
    <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4">
      <p className="font-medium text-emerald-300">
        {title}
      </p>

      <p className="mt-1 text-sm text-emerald-200/70">
        {description}
      </p>
    </div>
  );
}