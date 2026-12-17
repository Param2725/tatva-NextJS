import { otherService } from "@/lib/enquiry-fields";
import { whatsappUrl } from "@/lib/site";

/** Opens a chat with the office, with the enquiry typed in and ready to send. Takes the fields of an enquiry form. */
export function enquiryUrl(form: FormData, services: { slug: string; name: string }[]) {
  const value = (name: string) => String(form.get(name) ?? "").trim();
  const service = services.find((item) => item.slug === value("service")) ?? otherService;
  const message = value("message");

  return whatsappUrl(
    [
      "*Website enquiry*",
      "",
      `*Name:* ${value("name")}`,
      `*Phone:* ${value("phone")}`,
      `*Email:* ${value("email")}`,
      `*Service:* ${service.name}`,
      ...(message ? ["", "*Message:*", message] : []),
    ].join("\n"),
  );
}
