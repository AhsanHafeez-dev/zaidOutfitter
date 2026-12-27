import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";

export async function GET() {
  const categories = await getPrisma().category.findMany({
    where: { isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true, description: true, imageUrl: true, sortOrder: true },
  });
  return NextResponse.json({ categories });
}
