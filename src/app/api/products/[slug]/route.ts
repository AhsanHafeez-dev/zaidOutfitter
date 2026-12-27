import { NextResponse } from "next/server";
import { getPublishedProductBySlug } from "@/lib/store";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);
  if (!product) return NextResponse.json({ error: { code: "NOT_FOUND", message: "Product not found." } }, { status: 404 });
  return NextResponse.json({ product });
}
