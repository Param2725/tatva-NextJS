import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReviewEditor } from "@/components/admin/ReviewEditor";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableReview } from "@/lib/admin/reviews";

export const metadata: Metadata = { title: "Edit review" };

export default async function EditReviewPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const editable = await getEditableReview((await params).id);
  if (!editable) notFound();

  return <ReviewEditor {...editable} />;
}
