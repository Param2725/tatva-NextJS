"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { buttonClass } from "@/components/site/Button";
import { ContactInput, controlClass, Field } from "@/components/site/Field";
import { clearEnquiryDraft, readEnquiryDraft } from "@/lib/enquiry-draft";
import { whatsappUrl } from "@/lib/site";

type ServiceOption = { slug: string; name: string };

const otherService = "Other / Not sure";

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

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <ContactInput field="name" idPrefix="contact" />
        <ContactInput field="phone" idPrefix="contact" />
      </div>
      <ContactInput field="email" idPrefix="contact" />
      <Field label="Service" htmlFor="contact-service">
        <select id="contact-service" name="service" required defaultValue="" className={controlClass}>
          <option value="" disabled>
            Choose a service
          </option>
          {services.map((service) => (
            <option key={service.slug} value={service.slug}>
              {service.name}
            </option>
          ))}
          <option value="other">{otherService}</option>
        </select>
      </Field>
      <Field
        label={
          <>
            Message <span className="font-normal text-slate">(optional)</span>
          </>
        }
        htmlFor="contact-message"
      >
        <textarea id="contact-message" name="message" rows={5} maxLength={2000} className={controlClass} />
      </Field>
      <div>
        <button type="submit" className={buttonClass("primary", "w-full sm:w-auto")}>
          Continue on WhatsApp
        </button>
        <p className="mt-3 text-base text-slate">
          WhatsApp opens with your details filled in. Press send there to reach us.
        </p>
      </div>
      <div role="status">
        {sentUrl ? (
          <p className="rounded-md bg-mist p-4 text-ink">
            Your message is ready in WhatsApp. If it did not open,{" "}
            <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="text-blue underline">
              open WhatsApp here
            </a>
            .
          </p>
        ) : null}
      </div>
    </form>
  );
}
