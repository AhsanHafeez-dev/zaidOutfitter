import { NextResponse } from "next/server";
import { requireAdminApi, assertSameOrigin } from "@/lib/auth";
import { handleApiError, apiError } from "@/lib/api";
import { getSettings, updateSettings } from "@/lib/settings";
import { settingsSchema } from "@/lib/validation";

export async function GET() {
  const admin = await requireAdminApi();
  if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  try {
    if (!assertSameOrigin(request)) return apiError("FORBIDDEN", "Invalid request origin.", 403);
    const admin = await requireAdminApi();
    if (!admin) return apiError("UNAUTHORIZED", "Admin login required.", 401);

    const parsed = settingsSchema.parse(await request.json());
    const settings = await updateSettings(parsed);
    return NextResponse.json({ settings });
  } catch (err) {
    return handleApiError(err);
  }
}
