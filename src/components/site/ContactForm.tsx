"use client";

import { CircleCheck, Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { clearEnquiryDraft, readEnquiryDraft } from "@/lib/enquiry-draft";
import { phoneInputProps } from "@/lib/phone";
import { whatsappUrl } from "@/lib/site";

type ServiceOption = { slug: string; name: string };

const otherService = "Other / Not Sure";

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
  const [sentUrl, setSentUrl] = useState<string>();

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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const service = services.find((item) => item.slug === value("service"))?.name ?? otherService;

    const url = whatsappUrl(
      [
        "*Website enquiry*",
        `*Name:* ${value("name")}`,
        `*Phone:* ${value("phone")}`,
        `*Email:* ${value("email")}`,
        `*Service:* ${service}`,
        `*Message:* ${value("message") || "None"}`,
      ].join("\n"),
    );

    // Opened directly from the click, so browsers do not treat it as a popup.
    window.open(url, "_blank", "noopener,noreferrer");
    clearEnquiryDraft();
    setSentUrl(url);
  }

  if (sentUrl) {
    return (
      <div role="status" className="flex flex-col items-center py-12 text-center">
        <span className="mb-5 flex size-16 items-center justify-center rounded-full bg-green-100">
          <CircleCheck size={32} className="text-green-600" aria-hidden />
        </span>
        <h3 className="mb-2 text-[20px] font-extrabold text-navy">Thank You!</h3>
        <p className="max-w-[380px] text-[15px] leading-[1.6] text-gray-600">
          Your enquiry is ready in WhatsApp. Press send there, and our expert will contact you within 2 business hours.
        </p>
        <a
          href={sentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 text-sm font-semibold text-blue underline"
        >
          WhatsApp did not open? Open it here
        </a>
        <button
          type="button"
          onClick={() => setSentUrl(undefined)}
          className="mt-6 rounded-xl bg-[#e0f2fe] px-6 py-2.5 text-sm font-semibold text-blue transition-colors hover:bg-[#bae6fd]"
        >
          Submit Another Enquiry
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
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
          name="email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          required
          maxLength={200}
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
          <option value="other" className="text-gray-900">
            {otherService}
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
      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange py-3.5 text-[15px] font-bold text-white shadow-[0_4px_20px_rgba(247,127,0,0.35)] transition-colors duration-200 hover:bg-orange-deep"
      >
        <Send size={16} aria-hidden />
        Request Free Consultation
      </button>
      <p className="text-center text-[12px] text-gray-500">
        Opens WhatsApp with your details filled in. We respect your data.
      </p>
    </form>
  );
}
