import { PreviewFrame } from "@/components/admin/editor/PreviewFrame";
import { ServiceCard } from "@/components/site/ServiceCard";
import { ServiceBody, ServiceTop } from "@/components/site/ServiceView";
import type { Service } from "@/lib/service-schema";

/** Draws the service with the same components as the website. */
export function ServicePreview({ service }: { service: Service }) {
  const shown = { ...service, title: service.title || service.name };

  return (
    <div className="space-y-8">
      <PreviewFrame title="Service page">
        <div inert>
          <ServiceTop service={shown} />
        </div>
        <ServiceBody service={shown} />
      </PreviewFrame>

      <section aria-labelledby="preview-card">
        <h2 id="preview-card" className="mb-3 text-lg font-bold text-navy">
          Card on the homepage and services page
        </h2>
        <div inert className="max-w-sm">
          <ServiceCard service={shown} />
        </div>
      </section>
    </div>
  );
}
