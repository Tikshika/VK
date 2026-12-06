"use client";

import { useState } from "react";
import { uploadClientLogo } from "@/app/actions/actions";
import { Icon, StatusMessage, SubmitButton } from "@/components/ui";
import { useServerForm } from "@/components/use-server-form";

const MAX = 2 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp"];

export function ClientLogoForm() {
  const { state, pending, ref, onSubmit } = useServerForm(uploadClientLogo);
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
        <span className="field-label">Client Logo</span>
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded border-2 border-dashed border-outline-variant bg-surface-low px-4 py-8 text-center transition-colors duration-100 hover:border-brand-navy">
          <Icon name="add_photo_alternate" className="!text-4xl text-brand-navy" />
          <span className="text-sm font-semibold text-primary">
            {fileName ? `Selected: ${fileName}` : "Click to select logo image"}
          </span>
          <span className="text-xs text-on-surface-variant">PNG, JPG or WebP up to 2 MB (wide logos on a clean background work best)</span>
          <input
            name="logo"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setFileName(f?.name ?? "");
              setFileError(f && (!TYPES.includes(f.type) || f.size > MAX) ? "Upload failed: logo must be PNG, JPG or WebP under 2 MB." : "");
            }}
          />
        </label>
        {fileError && <p role="alert" className="mt-2 text-sm text-error">{fileError}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">Client Name</span>
          <input name="name" required maxLength={120} placeholder="e.g. Ashok Leyland" className="field" />
        </label>
        <label>
          <span className="field-label">Tile Background</span>
          <input name="bgColor" type="color" defaultValue="#ffffff" className="field !p-1" />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm text-on-surface">
        <input name="cover" type="checkbox" className="size-4" />
        Fill the whole tile (crops the image to fit)
      </label>
      <p className="text-xs text-on-surface-variant">
        Pick the logo&apos;s own background colour for logos supplied on dark backgrounds; leave white otherwise.
      </p>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="reset" className="btn-secondary">Clear Form</button>
        <SubmitButton pending={pending} icon="upload_file">Add Client Logo</SubmitButton>
      </div>
      <StatusMessage state={state} />
    </form>
  );
}
