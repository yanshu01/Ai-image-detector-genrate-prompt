"use client";

import { useState } from "react";

import {
  uploadImageToCloudinary,
  type CloudinaryUploadResult,
} from "@/lib/cloudinary/upload";

interface UseUploadReturn {
  uploadImage: (
    file: File,
    userId: string,
    imageType: "image1" | "image2"
  ) => Promise<CloudinaryUploadResult | null>;
  isUploading: boolean;
  uploadError: string;
  uploadProgress: number;
  resetUpload: () => void;
}

export function useUpload(): UseUploadReturn {
  const [isUploading, setIsUploading] =
    useState(false);

  const [uploadError, setUploadError] =
    useState("");

  const [uploadProgress, setUploadProgress] =
    useState(0);

  async function uploadImage(
    file: File,
    userId: string,
    imageType: "image1" | "image2"
  ) {
    try {
      setIsUploading(true);
      setUploadError("");
      setUploadProgress(15);

      const progressTimer = window.setInterval(
        () => {
          setUploadProgress((current) => {
            if (current >= 85) {
              return current;
            }

            return current + 10;
          });
        },
        300
      );

      try {
        const result =
          await uploadImageToCloudinary(
            file,
            userId,
            imageType
          );

        setUploadProgress(100);

        return result;
      } finally {
        window.clearInterval(progressTimer);
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Image upload failed.";

      setUploadError(message);
      setUploadProgress(0);

      return null;
    } finally {
      setIsUploading(false);
    }
  }

  function resetUpload() {
    setUploadError("");
    setUploadProgress(0);
    setIsUploading(false);
  }

  return {
    uploadImage,
    isUploading,
    uploadError,
    uploadProgress,
    resetUpload,
  };
}