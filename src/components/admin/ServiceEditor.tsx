"use client";

import { useState } from "react";
import { saveService } from "@/app/admin/(panel)/services/actions";
import { AddressField, EditorFrame, Part, SearchFields } from "@/components/admin/editor/EditorFrame";
import { IconField, LinesField, TextArea, TextField } from "@/components/admin/editor/fields";
import { SectionList, type KeyedSection } from "@/components/admin/editor/SectionList";
import { ServicePreview } from "@/components/admin/editor/ServicePreview";
import { useEditor } from "@/components/admin/editor/useEditor";
import { checkService } from "@/lib/admin/check-service";
import type { EditableService } from "@/lib/admin/services";
import type { Service } from "@/lib/service-schema";
import { toSlug } from "@/lib/slug";

type Form = Omit<Service, "sections" | "updatedAt"> & { sections: KeyedSection[] };

function toForm({ updatedAt, sections, ...service }: Service): Form {
  return { ...service, sections: sections.map((section, index) => ({ ...section, key: `saved-${index}` })) };
}

/** What is checked and saved: no keys, and no values left over from another card style. */
function toService({ sections, ...form }: Form): Service {
  return {
    ...form,
    sections: sections.map(({ key, ...section }) =>
      section.type === "cards" && section.layout !== "limits"
        ? { ...section, items: section.items.map((item) => ({ ...item, facts: undefined })) }
        : section,
    ),
  };
}

export function ServiceEditor({ id, version, service }: Omit<EditableService, "id"> & { id: string | null }) {
  const [initial] = useState(() => toForm(service));
  const [openKeys, setOpenKeys] = useState<ReadonlySet<string>>(
    () => new Set(id ? [] : initial.sections.map((section) => section.key)),
  );
  const editor = useEditor<Form>({
    id,
    version,
    initial,
    base: "/admin/services",
    check: (form) => checkService(toService(form)).issues,
    send: ({ form, ...input }) => saveService({ ...input, service: toService(form) }),
    onIssues(issues, form) {
      const keys = Object.keys(issues).map((path) => form.sections[Number(path.match(/^sections\.(\d+)/)?.[1])]?.key);
      setOpenKeys((open) => new Set([...open, ...keys.filter((key) => key !== undefined)]));
    },
  });
  const { form, saved, change } = editor;

  function changeName(name: string) {
    // The address follows the name until it is edited or the service is saved.
    const followsName = !id && form.slug === toSlug(form.name);
    change({ name, ...(followsName ? { slug: toSlug(name) } : {}) });
  }

  function toggleSection(key: string) {
    setOpenKeys((keys) => {
      const next = new Set(keys);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  return (
    <EditorFrame
      editor={editor}
      title={form.name || (id ? "Untitled service" : "Add a service")}
      list={{ href: "/admin/services", label: "All services" }}
      path={`/services/${saved.form.slug}`}
      preview={<ServicePreview service={toService(form)} />}
    >
      <Part title="Basics">
        <TextField
          label="Name"
          hint="Used on the homepage card, in the footer and in the enquiry form."
          path="name"
          value={form.name}
          onChange={changeName}
        />
        <TextField
          label="Page heading"
          hint="The large heading at the top of the service page."
          path="title"
          value={form.title}
          onChange={(title) => change({ title })}
        />
        <TextField
          label="Line under the heading"
          hint="Optional."
          path="tagline"
          value={form.tagline}
          onChange={(tagline) => change({ tagline })}
        />
        <AddressField
          prefix="/services/"
          value={form.slug}
          current={saved.form.status === "draft" ? undefined : saved.form.slug}
          onChange={(slug) => change({ slug })}
        />
      </Part>

      <Part title="Homepage card" about="Shown on the homepage and on the page that lists all services.">
        <IconField label="Icon" value={form.icon} onChange={(icon) => change({ icon })} />
        <TextArea
          label="Short description"
          path="summary"
          value={form.summary}
          onChange={(summary) => change({ summary })}
        />
        <LinesField
          label="Highlights"
          hint="One per line. Three or four work best."
          path="features"
          value={form.features}
          onChange={(features) => change({ features })}
        />
        <TextField
          label="Starting price"
          hint="Optional, such as ₹2,999."
          path="priceLabel"
          value={form.priceLabel}
          onChange={(priceLabel) => change({ priceLabel })}
        />
      </Part>

      <section aria-labelledby="part-content">
        <h2 id="part-content" className="text-lg font-bold text-navy">
          Page content
        </h2>
        <p className="mt-1 mb-4 text-sm text-gray-700">
          Sections appear on the page in this order. Text placed first sits beside the enquiry form.
        </p>
        <SectionList
          sections={form.sections}
          openKeys={openKeys}
          onToggle={toggleSection}
          onChange={(sections, removedName) => change({ sections }, removedName)}
        />
      </section>

      <SearchFields
        about="Optional. Without these, Google sees the page heading and short description."
        address={`/services/${form.slug}`}
        title={form.seoTitle}
        description={form.seoDescription}
        fallback={{ title: form.title || form.name || "Page heading", description: form.summary || "Short description" }}
        onChange={change}
      />
    </EditorFrame>
  );
}
