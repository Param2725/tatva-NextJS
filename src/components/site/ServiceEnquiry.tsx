"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { buttonClass } from "@/components/site/Button";
import { ContactInput } from "@/components/site/Field";
import { saveEnquiryDraft } from "@/lib/enquiry-draft";

export function ServiceEnquiry({ slug, serviceName }: { slug: string; serviceName: string }) {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    saveEnquiryDraft({ name: value("name"), email: value("email"), phone: value("phone"), service: slug });
    router.push(`/contact?service=${slug}`);
  }

  return (
    <div className="rounded-lg border border-line bg-mist p-6 lg:p-7">
      <h2 className="text-2xl leading-tight text-navy">Talk to us about {serviceName}</h2>
      <p className="mt-2 text-slate">Add your details. You can write your question on the next page.</p>
      <form onSubmit={handleSubmit} className="mt-5 grid gap-4">
        <ContactInput field="name" idPrefix="enquiry" />
        <ContactInput field="phone" idPrefix="enquiry" />
        <ContactInput field="email" idPrefix="enquiry" />
        <button type="submit" className={buttonClass("primary", "mt-1 w-full")}>
          Continue to your message
        </button>
      </form>
    </div>
  );
}
