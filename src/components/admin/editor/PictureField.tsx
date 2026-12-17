"use client";

import { ImagePlus } from "lucide-react";
import { useId, useRef, useState, type ChangeEvent } from "react";
import { TextField } from "@/components/admin/editor/fields";
import { pictureTypes, uploadPicture } from "@/components/admin/editor/upload-picture";
import { buttons } from "@/components/admin/styles";
import type { Picture } from "@/lib/post-body";

type Props = {
  label: string;
  hint: string;
  path: string;
  value: Picture | null;
  onChange: (value: Picture | null, removedName?: string) => void;
};

/** Uploads one picture and asks what it shows. */
export function PictureField({ label, hint, path, value, onChange }: Props) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setIsUploading(true);
    const result = await uploadPicture(file);
    setIsUploading(false);
    if ("picture" in result) onChange(result.picture);
    else setError(result.message);
  }

  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="mb-1.5 text-sm font-semibold text-gray-800">
        {label}
      </p>
      {value ? (
        // eslint-disable-next-line @next/next/no-img-element -- already small, and only seen in the admin
        <img src={value.src} alt={value.alt} width={value.width} height={value.height} className="mb-3 h-auto max-h-64 w-auto rounded-lg border border-gray-200" />
      ) : null}
      <input ref={inputRef} type="file" accept={pictureTypes} onChange={handleFile} aria-label={label} tabIndex={-1} className="sr-only" />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => inputRef.current?.click()} disabled={isUploading} className={buttons.secondary}>
          <ImagePlus size={16} aria-hidden />
          {isUploading ? "Uploading…" : value ? "Replace Picture" : "Choose Picture"}
        </button>
        {value ? (
          <button
            type="button"
            onClick={() => onChange(null, label)}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100"
          >
            Remove
          </button>
        ) : null}
      </div>
      <p role="status" className="text-sm font-medium text-red-700 not-empty:mt-1.5">
        {error}
      </p>
      <p className="mt-1.5 text-sm text-gray-600">{hint}</p>
      {value ? (
        <div className="mt-4">
          <TextField
            label="What the picture shows"
            hint="Read aloud to people who cannot see it, and used by Google Images."
            path={`${path}.alt`}
            value={value.alt}
            onChange={(alt) => onChange({ ...value, alt })}
          />
        </div>
      ) : null}
    </div>
  );
}
