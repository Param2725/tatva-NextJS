"use client";

import { useId } from "react";
import { saveReview } from "@/app/admin/(panel)/reviews/actions";
import { EditorFrame, Part } from "@/components/admin/editor/EditorFrame";
import { TextArea, TextField } from "@/components/admin/editor/fields";
import { useEditor } from "@/components/admin/editor/useEditor";
import { inputClass } from "@/components/admin/styles";
import { ReviewCard, ReviewLetter } from "@/components/site/ReviewCard";
import { checkReview } from "@/lib/admin/check-review";
import { toShownReview, type Review } from "@/lib/review-schema";

type Props = { id: string | null; version: string; review: Review };

export function ReviewEditor({ id, version, review }: Props) {
  const { updatedAt, ...initial } = review;
  const editor = useEditor({
    id,
    version,
    initial,
    base: "/admin/reviews",
    check: (form) => checkReview(form).issues,
    send: ({ form, ...input }) => saveReview({ ...input, review: form }),
  });
  const { form, change } = editor;
  const ratingId = useId();
  const shown = toShownReview(form, "preview", 0);

  return (
    <EditorFrame
      editor={editor}
      title={form.company || (id ? "Unnamed review" : "Add a review")}
      list={{ href: "/admin/reviews", label: "All reviews" }}
      path="/#testimonials"
      preview={
        <div className="space-y-8">
          <section aria-labelledby="preview-card">
            <h2 id="preview-card" className="mb-3 text-lg font-bold text-navy">
              Card on the homepage
            </h2>
            <div inert className="max-w-sm">
              <ReviewCard review={shown} />
            </div>
          </section>
          <section aria-labelledby="preview-letter">
            <h2 id="preview-letter" className="mb-3 text-lg font-bold text-navy">
              Full letter, after “Read more”
            </h2>
            <div className="max-w-2xl overflow-hidden rounded-2xl border border-gray-300 bg-white">
              <ReviewLetter review={shown} headingId="preview-letter-name" />
            </div>
          </section>
        </div>
      }
    >
      <Part title="Client">
        <TextField label="Company" path="company" value={form.company} onChange={(company) => change({ company })} />
        <TextField
          label="Name"
          hint="The person who signed the letter. Without a name, the job title is shown."
          path="name"
          value={form.name}
          onChange={(name) => change({ name })}
        />
        <TextField
          label="Job title"
          hint="Such as Director or General Manager."
          path="role"
          value={form.role}
          onChange={(role) => change({ role })}
        />
        <TextField
          label="Initials"
          hint="Optional. Shown in the circle beside the name. Without them, the website uses the first letters of the name."
          path="initials"
          value={form.initials}
          onChange={(initials) => change({ initials })}
        />
      </Part>

      <Part title="Review">
        <TextField
          label="Service"
          hint="What the client came for, such as GeM Registration."
          path="service"
          value={form.service}
          onChange={(service) => change({ service })}
        />
        <TextArea
          label="Full text"
          hint="Leave an empty line between paragraphs. The card shows the beginning, and “Read more” opens the rest."
          path="text"
          rows={10}
          value={form.text}
          onChange={(text) => change({ text })}
        />
        <div>
          <label htmlFor={ratingId} className="mb-1.5 block text-sm font-semibold text-gray-800">
            Stars
          </label>
          <select
            id={ratingId}
            value={form.rating}
            onChange={(event) => change({ rating: Number(event.target.value) })}
            className={`${inputClass} sm:max-w-40`}
          >
            {[5, 4, 3, 2, 1].map((count) => (
              <option key={count} value={count}>
                {count} {count === 1 ? "star" : "stars"}
              </option>
            ))}
          </select>
        </div>
      </Part>
    </EditorFrame>
  );
}
