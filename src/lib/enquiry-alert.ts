import "server-only";
import nodemailer from "nodemailer";
import type { EnquiryDetails } from "@/lib/enquiries";
import { site } from "@/lib/site";

/** Emails the office about an enquiry. Does nothing until SMTP_HOST is set. */
export async function sendEnquiryAlert(result: "created" | "updated", enquiry: EnquiryDetails) {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
  if (!SMTP_HOST) return;

  const port = Number(SMTP_PORT || 587);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    // Never send the password over an unencrypted connection.
    requireTLS: Boolean(SMTP_USER),
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
    connectionTimeout: 10_000,
    socketTimeout: 20_000,
  });

  try {
    await transport.sendMail({
      from: { name: `${site.name} website`, address: SMTP_FROM || SMTP_USER || site.email },
      to: site.email,
      replyTo: { name: enquiry.name, address: enquiry.email },
      subject: `${result === "created" ? "New enquiry" : "Enquiry updated"}: ${enquiry.serviceName}, ${enquiry.name}`,
      text: [
        `Name: ${enquiry.name}`,
        `Phone: ${enquiry.phone}`,
        `Email: ${enquiry.email}`,
        `Service: ${enquiry.serviceName}`,
        "",
        enquiry.message || "No message.",
      ].join("\n"),
    });
  } catch (error) {
    // The enquiry itself is already saved.
    console.error("Enquiry alert email failed:", error);
  }
}
