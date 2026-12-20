import type { Metadata } from "next";
import { ReviewEditor } from "@/components/admin/ReviewEditor";
import { requireAccess } from "@/lib/admin/auth";
import type { Review } from "@/lib/review-schema";

export const metadata: Metadata = { title: "Add review" };

const blank: Review = {
  name: "",
  role: "",
  company: "",
  service: "",
  text: "",
  rating: 5,
  initials: "",
  order: 0,
  status: "draft",
};

export default async function NewReviewPage() {
  await requireAccess("reviews");
  return <ReviewEditor id={null} version="" review={blank} />;
}
