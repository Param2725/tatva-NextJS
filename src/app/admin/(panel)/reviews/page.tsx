import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { deleteReview, reorderReviews, setReviewStatus } from "@/app/admin/(panel)/reviews/actions";
import { ContentList } from "@/components/admin/ContentList";
import { buttons } from "@/components/admin/styles";
import { AdminLink } from "@/components/admin/UnsavedChanges";
import { requireAccess } from "@/lib/admin/auth";
import { listReviews } from "@/lib/admin/reviews";

export const metadata: Metadata = { title: "Reviews" };

export default async function ReviewsPage() {
  await requireAccess("reviews");

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy">Reviews</h1>
        <AdminLink href="/admin/reviews/new" className={buttons.primary}>
          <Plus size={16} aria-hidden />
          Add Review
        </AdminLink>
      </div>
      <ContentList
        items={await listReviews()}
        noun="review"
        base="/admin/reviews"
        setStatus={setReviewStatus}
        remove={deleteReview}
        reorder={reorderReviews}
      />
    </>
  );
}
