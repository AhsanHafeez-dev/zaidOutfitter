import { redirect } from "next/navigation";

export default async function LegacyCollection({ params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  redirect(`/category/${handle}`);
}
