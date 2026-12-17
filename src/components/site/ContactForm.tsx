"use client";

import { CircleCheck, LoaderCircle, MessageCircle, Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { SpamTrap } from "@/components/site/SpamTrap";
import { clearEnquiryDraft, newEnquiryId, readEnquiryDraft } from "@/lib/enquiry-draft";
import { emailInputProps, otherService, phoneInputProps, spamTrapName } from "@/lib/enquiry-fields";
import { sendEnquiry } from "@/lib/send-enquiry";
import { site, whatsappUrl } from "@/lib/site";

type ServiceOption = { slug: string; name: string };

type FieldProps = { label: string; name: string; required?: boolean; children: ReactNode };

function Field({ label, name, required, children }: FieldProps) {
  return (
    <div>
      <label htmlFor={`contact-${name}`} className="mb-1.5 block text-[13px] font-semibold text-gray-700">
        {label}
        {required ? (
          <span className="text-red-500" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
      </label>
      {children}
    </div>
  );
}

export function ContactForm({ services }: { services: ServiceOption[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const thanksRef = useRef<HTMLHeadingElement>(null);
  // Kept until the enquiry is saved, so trying again never adds a second one.
  const enquiryId = useRef<string>(undefined);
  const [status, setStatus] = useState<"ready" | "sending" | "failed" | "saved">("ready");
  const [whatsappLink, setWhatsappLink] = useState("");

  // Bring over the service, and any details typed on the service page.
  useEffect(() => {
    const draft = readEnquiryDraft();
    const service = new URLSearchParams(window.location.search).get("service") ?? draft.service;
    for (const [name, value] of Object.entries({ ...draft, service })) {
      const control = formRef.current?.elements.namedItem(name);
      if (!value || !(control instanceof HTMLInputElement || control instanceof HTMLSelectElement)) continue;
      if (!control.value) control.value = value;
    }
  }, []);

  // The form is replaced by a message, so move keyboard and screen reader users to it.
  useEffect(() => {
    if (status === "saved") thanksRef.current?.focus();
  }, [status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const details = {
      name: value("name"),
      phone: value("phone"),
      email: value("email"),
      service: value("service"),
      message: value("message"),
    };
    const serviceName = services.find((item) => item.slug === details.service)?.name ?? otherService.name;
    setWhatsappLink(
      whatsappUrl(
        [
          "*Website enquiry*",
          `*Name:* ${details.name}`,
          `*Phone:* ${details.phone}`,
          `*Email:* ${details.email}`,
          `*Service:* ${serviceName}`,
          `*Message:* ${details.message || "None"}`,
        ].join("\n"),
      ),
    );
    setStatus("sending");

    const draft = readEnquiryDraft();
    enquiryId.current ??= draft.id ?? newEnquiryId();
    const isSaved = await sendEnquiry({
      ...details,
      id: enquiryId.current,
      page: draft.page ?? window.location.pathname,
      confirmed: true,
      [spamTrapName]: value(spamTrapName),
    });

    if (isSaved) {
      enquiryId.current = undefined;
      clearEnquiryDraft();
    }
    setStatus(isSaved ? "saved" : "failed");
  }

  if (status === "saved") {
    return (
      <div className="flex flex-col items-center py-12 text-center">
        <span className="mb-5 flex size-16 items-center justify-center rounded-full bg-green-100">
          <CircleCheck size={32} className="text-green-600" aria-hidden />
        </span>
        <h3 ref={thanksRef} tabIndex={-1} className="mb-2 text-[20px] font-extrabold text-navy outline-none">
          Thank You!
        </h3>
        <p className="max-w-[360px] text-[15px] leading-[1.6] text-gray-600">
          Your enquiry has been received. Our expert will contact you within 2 business hours.
        </p>
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 flex items-center gap-2 rounded-xl bg-orange px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange-deep"
        >
          <MessageCircle size={16} aria-hidden />
          Continue on WhatsApp
        </a>
        <button
          type="button"
          onClick={() => setStatus("ready")}
          className="mt-3 rounded-xl bg-[#e0f2fe] px-6 py-2.5 text-sm font-semibold text-blue transition-colors hover:bg-[#bae6fd]"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  const isSending = status === "sending";

  return (
    <form
      ref={formRef}
      method="post"
      action="/api/enquiries"
      onSubmit={handleSubmit}
      aria-busy={isSending}
      className="relative space-y-5"
    >
      <input type="hidden" name="confirmed" value="true" />
      <input type="hidden" name="page" value="/contact" />
      <SpamTrap />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Full Name" name="name" required>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={100}
            placeholder="Enter Your Full Name"
            className="field"
          />
        </Field>
        <Field label="Phone Number" name="phone" required>
          <input id="contact-phone" {...phoneInputProps} placeholder="Enter Your Phone Number" className="field" />
        </Field>
      </div>
      <Field label="Email Address" name="email" required>
        <input
          id="contact-email"
          {...emailInputProps}
          placeholder="Enter Your Email Address"
          className="field"
        />
      </Field>
      <Field label="Service Required" name="service" required>
        <select
          id="contact-service"
          name="service"
          required
          defaultValue=""
          className="field cursor-pointer appearance-none invalid:text-gray-500"
        >
          <option value="">Select a service…</option>
          {services.map((service) => (
            <option key={service.slug} value={service.slug} className="text-gray-900">
              {service.name}
            </option>
          ))}
          <option value={otherService.slug} className="text-gray-900">
            {otherService.name}
          </option>
        </select>
      </Field>
      <Field label="Brief Message (Optional)" name="message">
        <textarea
          id="contact-message"
          name="message"
          rows={3}
          maxLength={2000}
          placeholder="Tell us a bit about your business…"
          className="field block resize-none"
        />
      </Field>
      {status === "failed" ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-[1.6] text-red-800">
          Your enquiry was not sent. Your details are still here, so please try again. You can also{" "}
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
            send it on WhatsApp
          </a>{" "}
          or call{" "}
          <a href={site.phone.href} className="font-semibold whitespace-nowrap underline">
            {site.phone.display}
          </a>
          .
        </p>
      ) : null}
      <button
        type="submit"
        aria-disabled={isSending}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange py-3.5 text-[15px] font-bold text-white shadow-[0_4px_20px_rgba(247,127,0,0.35)] transition-colors duration-200 hover:bg-orange-deep aria-disabled:cursor-not-allowed aria-disabled:bg-gray-500 aria-disabled:shadow-none"
      >
        {isSending ? (
          <>
            <LoaderCircle size={16} className="animate-spin" aria-hidden />
            Submitting…
          </>
        ) : (
          <>
            <Send size={16} aria-hidden />
            Request Free Consultation
          </>
        )}
      </button>
      <p className="text-center text-[12px] text-gray-500">
        We respect your data and reply within 2 business hours.
      </p>
    </form>
  );
}
