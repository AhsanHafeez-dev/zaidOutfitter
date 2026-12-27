import "server-only";
import { v2 as cloudinary } from "cloudinary";

export type ImageUploadFolder = "products" | "categories" | "payments";

function detectImageMime(bytes: Uint8Array): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "image/webp";
  return null;
}

function ensureCloudinaryConfig(): void {
  const missing = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"].filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Cloudinary is not configured. Missing environment variable(s): ${missing.join(", ")}. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.`);
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME as string,
    api_key: process.env.CLOUDINARY_API_KEY as string,
    api_secret: process.env.CLOUDINARY_API_SECRET as string,
  });
}

export async function saveImageUpload(file: File, folder: ImageUploadFolder): Promise<{ fileKey: string; url: string }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectImageMime(bytes);
  if (!mime) {
    throw new Error("Only JPG, PNG or WebP images are allowed.");
  }
  const max = folder === "payments" ? 5 * 1024 * 1024 : 8 * 1024 * 1024;
  if (bytes.length > max) {
    throw new Error(folder === "payments" ? "Payment proof must be 5 MB or smaller." : "Image must be 8 MB or smaller.");
  }
  ensureCloudinaryConfig();
  const dataUri = `data:${mime};base64,${Buffer.from(bytes).toString("base64")}`;
  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "image",
    allowed_formats: ["jpg", "png", "webp"],
  });
  return { fileKey: result.public_id, url: result.secure_url };
}

export function uploadUrl(fileKey: string): string {
  if (fileKey.startsWith("http://") || fileKey.startsWith("https://") || fileKey.startsWith("/")) return fileKey;
  return `/uploads/${fileKey}`;
}
