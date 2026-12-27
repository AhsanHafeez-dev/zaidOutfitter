import { NextResponse } from "next/server";
import { requireAdminApi, assertSameOrigin } from "@/lib/auth";
import { handleApiError, apiError } from "@/lib/api";
import { saveImageUpload, type ImageUploadFolder } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    if (!assertSameOrigin(request)) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const admin = await requireAdminApi();
    if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

    const form = await request.formData();
    const file = form.get("file");
    const folderRaw = String(form.get("folder") || "products");
    const folder: ImageUploadFolder = folderRaw === "categories" ? "categories" : "products";
    if (!(file instanceof File) || file.size === 0) {
      return apiError("VALIDATION_ERROR", "Select an image file to upload.", 400);
    }
    const saved = await saveImageUpload(file, folder);
    return NextResponse.json(saved, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
