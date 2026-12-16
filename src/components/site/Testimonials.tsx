import { ChevronDown } from "lucide-react";
import { GoogleRating } from "@/components/site/GoogleRating";
import { SectionHeading } from "@/components/site/SectionHeading";
import testimonials from "@/content/testimonials.json";

const previewLength = 190;

/** The letter without its greeting, cut at a word, for the collapsed view. */
function preview(text: string) {
  const body = text.replace(/^(Dear[^\n]*|To Whomsoever[^\n]*)\n+/, "").replace(/\s+/g, " ");
  return body.length <= previewLength ? body : `${body.slice(0, body.lastIndexOf(" ", previewLength))}…`;
}

export function Testimonials() {
  return (
    <section id="testimonials" className="bg-mist">
      <div className="shell band">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading title="What our clients say" intro="Letters from businesses we have worked with." />
          <GoogleRating className="text-navy" />
        </div>
        <ul className="mt-10 grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((item) => (
            <li key={item.company} className="rounded-lg border border-line bg-white p-6">
              <p className="text-lg leading-snug font-semibold text-navy">{item.company}</p>
              <p className="text-base text-slate">{[item.name, item.role].filter(Boolean).join(", ")}</p>
              <details className="group mt-4">
                <summary>
                  <span className="block group-open:hidden">{preview(item.text)}</span>
                  <span className="mt-3 inline-flex items-center gap-1 font-semibold text-blue underline-offset-4 hover:underline">
                    <span className="group-open:hidden">Read the full letter</span>
                    <span className="hidden group-open:inline">Close the letter</span>
                    <ChevronDown size={18} className="transition-transform group-open:rotate-180" aria-hidden />
                  </span>
                </summary>
                <blockquote className="mt-3 whitespace-pre-line">{item.text}</blockquote>
              </details>
              <p className="mt-4 border-t border-line pt-4 text-base text-slate">{item.service}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
