"use client";

import { Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { sendActivity } from "@/lib/analytics/send";
import { readEnquiryDraft } from "@/lib/enquiry-draft";
import { emailInputProps, otherService, phoneInputProps } from "@/lib/enquiry-fields";
import { enquiryUrl } from "@/lib/enquiry-message";
import { site } from "@/lib/site";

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

/** Opens WhatsApp with the enquiry typed in. The visitor only has to press send there. */
export function ContactForm({ services }: { services: ServiceOption[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  // Set once WhatsApp has been opened, and cleared when the details change.
  const [openedUrl, setOpenedUrl] = useState("");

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
    const form = new FormData(event.currentTarget);
    const url = enquiryUrl(form, services);
    setOpenedUrl(url);
    // Counts the click and the service. What the visitor typed is not sent.
    const service = String(form.get("service"));
    sendActivity({ event: "whatsapp", page: window.location.pathname, service });

    const tab = window.open(url, "_blank");
    if (tab) tab.opener = null;
    // Browsers inside apps such as Instagram may not open new tabs.
    else window.location.href = url;
  }

  return (
    <form
      ref={formRef}
      method="post"
      action="/api/whatsapp"
      onSubmit={handleSubmit}
      onChange={() => setOpenedUrl("")}
      className="space-y-5"
    >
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
      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange py-3.5 text-[15px] font-bold text-white shadow-[0_4px_20px_rgba(247,127,0,0.35)] transition-colors duration-200 hover:bg-orange-deep"
      >
        <Send size={16} aria-hidden />
        Request Free Consultation
      </button>
      <div role="status">
        {openedUrl ? (
          <p className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-[1.6] text-green-900">
            <strong>Press send in WhatsApp to reach us.</strong> Your message is ready there. If WhatsApp did not open,{" "}
            <a href={openedUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
              open it again
            </a>{" "}
            or call{" "}
            <a href={site.phone.href} className="font-semibold whitespace-nowrap underline">
              {site.phone.display}
            </a>
            .
          </p>
        ) : null}
      </div>
      <p className="text-center text-[12px] text-gray-500">
        This opens WhatsApp with your details filled in. We reply within 2 business hours.
      </p>
    </form>
  );
}
