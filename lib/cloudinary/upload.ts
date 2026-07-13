export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
}

interface CloudinaryApiResponse {
  secure_url?: string;
  public_id?: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
  error?: {
    message?: string;
  };
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function uploadImageToCloudinary(
  file: File,
  userId: string,
  imageType: "image1" | "image2"
): Promise<CloudinaryUploadResult> {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Only JPG, PNG, and WebP images are supported.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("The image must be smaller than 10 MB.");
  }

  const cloudName =
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  const uploadPreset =
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary environment variables are missing.");
  }

  const formData = new FormData();

  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append(
    "public_id",
    `${userId}_${Date.now()}_${imageType}`
  );

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = (await response.json()) as CloudinaryApiResponse;

  if (!response.ok) {
    throw new Error(
      data.error?.message || "Cloudinary upload failed."
    );
  }

  if (!data.secure_url || !data.public_id) {
    throw new Error("Cloudinary returned an invalid response.");
  }

  return {
    secureUrl: data.secure_url,
    publicId: data.public_id,
    width: data.width ?? 0,
    height: data.height ?? 0,
    format: data.format ?? "",
    bytes: data.bytes ?? file.size,
  };
}