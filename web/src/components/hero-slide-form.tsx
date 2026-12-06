"use client";

import { useState } from "react";
import { uploadHeroSlide } from "@/app/actions/actions";
import { Icon, StatusMessage, SubmitButton } from "@/components/ui";
import { useServerForm } from "@/components/use-server-form";

const MAX = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

export function HeroSlideForm() {
  const { state, pending, ref, onSubmit } = useServerForm(uploadHeroSlide);
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");

  return (
    <form
      ref={ref}
      onSubmit={(e) => {
        if (fileError) return e.preventDefault();
        onSubmit(e);
      }}
      onReset={() => {
        setFileName("");
        setFileError("");
      }}
      className="card space-y-5 p-5"
    >
      <div>
        <span className="field-label">Hero Image</span>
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded border-2 border-dashed border-outline-variant bg-surface-low px-4 py-8 text-center transition-colors duration-100 hover:border-brand-navy">
          <Icon name="add_photo_alternate" className="!text-4xl text-brand-navy" />
          <span className="text-sm font-semibold text-primary">
            {fileName ? `Selected: ${fileName}` : "Click to select hero image"}
          </span>
          <span className="text-xs text-on-surface-variant">
            PNG, JPG or WebP up to 5 MB. Use a 4:3 landscape photo on the same steel-bench background as the other slides.
          </span>
          <input
            name="image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setFileName(f?.name ?? "");
              setFileError(f && (!TYPES.includes(f.type) || f.size > MAX) ? "Upload failed: image must be PNG, JPG or WebP under 5 MB." : "");
            }}
          />
        </label>
        {fileError && <p role="alert" className="mt-2 text-sm text-error">{fileError}</p>}
      </div>
      <label className="block">
        <span className="field-label">Caption</span>
        <input name="title" required maxLength={120} placeholder="e.g. Pressed rings and brackets" className="field" />
      </label>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="reset" className="btn-secondary">Clear Form</button>
        <SubmitButton pending={pending} icon="upload_file">Add Hero Image</SubmitButton>
      </div>
      <StatusMessage state={state} />
    </form>
  );
}
