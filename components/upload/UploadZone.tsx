"use client";

import Image from "next/image";
import {
  ChangeEvent,
  DragEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ImagePlus,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

interface UploadZoneProps {
  label: string;
  description: string;
  disabled?: boolean;
  onFileSelect: (file: File | null) => void;
}

export default function UploadZone({
  label,
  description,
  disabled = false,
  onFileSelect,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] =
    useState<string | null>(null);

  const [error, setError] = useState("");

  const [isDragging, setIsDragging] =
    useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function validateFile(file: File): string | null {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return "Only JPG, PNG and WebP images are supported.";
    }

    if (file.size > MAX_FILE_SIZE) {
      return "The image must be smaller than 10 MB.";
    }

    return null;
  }

  function selectFile(file: File) {
    const validationError = validateFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const localPreviewUrl =
      URL.createObjectURL(file);

    setSelectedFile(file);
    setPreviewUrl(localPreviewUrl);
    setError("");

    onFileSelect(file);
  }

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    selectFile(file);

    event.target.value = "";
  }

  function handleDragEnter(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();

    if (!disabled) {
      setIsDragging(true);
    }
  }

  function handleDragOver(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
  }

  function handleDragLeave(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();

    if (
      event.currentTarget.contains(
        event.relatedTarget as Node
      )
    ) {
      return;
    }

    setIsDragging(false);
  }

  function handleDrop(
    event: DragEvent<HTMLDivElement>
  ) {
    event.preventDefault();
    setIsDragging(false);

    if (disabled) {
      return;
    }

    const file =
      event.dataTransfer.files?.[0];

    if (!file) {
      return;
    }

    selectFile(file);
  }

  function openFilePicker() {
    if (!disabled) {
      inputRef.current?.click();
    }
  }

  function removeFile() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(null);
    setPreviewUrl(null);
    setError("");

    onFileSelect(null);
  }

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        disabled={disabled}
        className="hidden"
      />

      {!previewUrl ? (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          onClick={openFilePicker}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" ||
              event.key === " "
            ) {
              event.preventDefault();
              openFilePicker();
            }
          }}
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={[
            "group flex min-h-72 w-full cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-10 text-center transition",
            isDragging
              ? "border-blue-400 bg-blue-500/10"
              : "border-white/15 bg-white/[0.03] hover:border-blue-400/70 hover:bg-white/[0.06]",
            disabled
              ? "cursor-not-allowed opacity-50"
              : "",
          ].join(" ")}
        >
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400 transition group-hover:scale-105">
            {isDragging ? (
              <UploadCloud className="h-8 w-8" />
            ) : (
              <ImagePlus className="h-8 w-8" />
            )}
          </div>

          <h3 className="mt-5 text-lg font-semibold text-white">
            {isDragging
              ? "Drop your image here"
              : label}
          </h3>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
            {description}
          </p>

          <p className="mt-4 text-xs text-slate-500">
            JPG, PNG or WebP · Maximum 10 MB
          </p>

          <span className="mt-6 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition group-hover:bg-slate-200">
            Browse image
          </span>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04]">
          <div className="relative aspect-video bg-slate-900">
            <Image
              src={previewUrl}
              alt="Selected image preview"
              fill
              unoptimized
              className="object-contain"
            />
          </div>

          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="truncate font-medium text-white">
                {selectedFile?.name}
              </p>

              <p className="mt-1 text-sm text-slate-400">
                {selectedFile
                  ? formatFileSize(
                      selectedFile.size
                    )
                  : ""}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={openFilePicker}
                disabled={disabled}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10 disabled:opacity-50"
              >
                <RefreshCw className="h-4 w-4" />
                Replace
              </button>

              <button
                type="button"
                onClick={removeFile}
                disabled={disabled}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} bytes`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(
    bytes /
    (1024 * 1024)
  ).toFixed(1)} MB`;
}