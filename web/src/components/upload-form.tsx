"use client";

import { useState } from "react";
import { uploadProduct } from "@/app/actions/actions";
import { Icon, StatusMessage, SubmitButton } from "@/components/ui";
import { useServerForm } from "@/components/use-server-form";
import type { Category } from "@/lib/types";

const MAX = 5 * 1024 * 1024;

export function UploadForm({ categories }: { categories: Category[] }) {
  const { state, pending, ref, onSubmit } = useServerForm(uploadProduct);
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
        <span className="field-label">Component Photograph</span>
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded border-2 border-dashed border-outline-variant bg-surface-low px-4 py-8 text-center transition-colors duration-100 hover:border-brand-navy">
          <Icon name="add_photo_alternate" className="!text-4xl text-brand-navy" />
          <span className="text-sm font-semibold text-primary">
            {fileName ? `Selected: ${fileName}` : "Click to select component image"}
          </span>
          <span className="text-xs text-on-surface-variant">JPG or PNG up to 5 MB (4:3 recommended)</span>
          <input
            name="image"
            type="file"
            accept="image/png,image/jpeg"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setFileName(f?.name ?? "");
              setFileError(f && (!["image/png", "image/jpeg"].includes(f.type) || f.size > MAX) ? "Upload failed: image must be JPG or PNG under 5 MB." : "");
            }}
          />
        </label>
        {fileError && <p role="alert" className="mt-2 text-sm text-error">{fileError}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">Component Name</span>
          <input name="name" required maxLength={120} placeholder="e.g. Deep-Drawn Bearing Ring" className="field" />
        </label>
        <label>
          <span className="field-label">Part Code</span>
          <input name="partCode" required maxLength={31} placeholder="e.g. VK-PR-408" className="field mono uppercase" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label>
          <span className="field-label">Category</span>
          <select name="category" className="field">
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="field-label">Material &amp; Thickness</span>
          <input name="material" required maxLength={80} placeholder="e.g. 1.8 mm SS304" className="field mono" />
        </label>
        <label>
          <span className="field-label">Tolerance</span>
          <input name="tolerance" maxLength={40} placeholder="e.g. +/-0.05 mm" className="field mono" />
        </label>
      </div>
      <label className="block">
        <span className="field-label">Technical Description</span>
        <textarea name="description" rows={4} required maxLength={2000} className="field" placeholder="Describe press operation, surface finish (zinc-plated, natural, passivated), and primary industrial application..." />
      </label>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="reset" className="btn-secondary">Clear Form</button>
        <SubmitButton pending={pending} icon="upload_file">Upload Product</SubmitButton>
      </div>
      <StatusMessage state={state} />
    </form>
  );
}
