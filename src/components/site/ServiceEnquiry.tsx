"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { SpamTrap } from "@/components/site/SpamTrap";
import { newEnquiryId, readEnquiryDraft, saveEnquiryDraft } from "@/lib/enquiry-draft";
import { emailInputProps, phoneInputProps, spamTrapName } from "@/lib/enquiry-fields";
import { sendEnquiry } from "@/lib/send-enquiry";

const inputClass =
  "w-full rounded border border-white/40 bg-transparent px-4 py-3 text-white transition-colors placeholder:text-white/70 focus:border-white focus:ring-1 focus:ring-white focus:outline-none";

/** Saves the enquiry, then opens the contact form with these details filled in. */
export function ServiceEnquiry({ slug }: { slug: string }) {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();

    // Sending the same form twice updates one enquiry.
    const previous = readEnquiryDraft();
    const id = (previous.service === slug && previous.id) || newEnquiryId();
    const details = { id, name: value("name"), email: value("email"), phone: value("phone"), service: slug };
    const page = window.location.pathname;

    // Not awaited: if this fails, the contact form sends the same enquiry again.
    void sendEnquiry({ ...details, page, message: "", confirmed: false, [spamTrapName]: value(spamTrapName) });
    saveEnquiryDraft({ ...details, page });
    router.push(`/contact?service=${slug}#contact`);
  }

  return (
    <div className="sticky top-28 overflow-hidden rounded-xl bg-linear-135 from-blue-deep to-blue px-[30px] py-10 shadow-2xl">
      <div className="absolute -top-10 -right-10 size-40 rounded-full bg-aqua opacity-20 blur-[40px]" aria-hidden />
      <h2 className="relative mb-8 text-center text-3xl font-bold text-white">Contact Us Now!</h2>
      <form method="post" action="/api/enquiries" onSubmit={handleSubmit} className="relative space-y-5">
        <input type="hidden" name="service" value={slug} />
        <input type="hidden" name="page" value={`/services/${slug}`} />
        <input
          name="name"
          type="text"
          autoComplete="name"
          aria-label="Your Name"
          placeholder="Your Name"
          required
          maxLength={100}
          className={inputClass}
        />
        <input {...emailInputProps} aria-label="Your Email" placeholder="Your Email" className={inputClass} />
        <input {...phoneInputProps} aria-label="Phone Number" placeholder="Phone Number" className={inputClass} />
        <SpamTrap />
        <button
          type="submit"
          className="mt-4 w-full rounded bg-cyan px-4 py-3.5 font-bold text-white shadow-[0_4px_14px_rgba(0,180,216,0.4)] transition duration-200 hover:-translate-y-1 hover:bg-[#0096c7]"
        >
          SEND
        </button>
      </form>
    </div>
  );
}
