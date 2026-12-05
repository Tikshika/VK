"use client";

import { submitInquiry, submitQuote } from "@/app/actions/actions";
import { Icon, StatusMessage, SubmitButton } from "@/components/ui";
import { useServerForm } from "@/components/use-server-form";
import type { Product } from "@/lib/types";

export function QuoteForm({ product }: { product: Product }) {
  const { state, pending, ref, onSubmit } = useServerForm(submitQuote);
  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-4">
      <input type="hidden" name="slug" value={product.slug} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">Batch Quantity</span>
          <input name="quantity" type="number" min={product.minOrderQty} step={100} defaultValue={Math.max(1000, product.minOrderQty)} required className="field mono" />
        </label>
        <label>
          <span className="field-label">Work Email</span>
          <div className="relative">
            <Icon name="mail" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input name="email" type="email" required placeholder="buyer@oem.in" inputMode="email" autoComplete="email" className="field pl-10" />
          </div>
        </label>
      </div>
      <label className="block">
        <span className="field-label">Custom Drawing or Finish Notes</span>
        <textarea name="notes" rows={3} maxLength={2000} className="field" placeholder="Optional: specify custom bore tolerance, plating, or delivery schedule..." />
      </label>
      <SubmitButton pending={pending} className="btn-primary w-full">Request Quote for {product.partCode}</SubmitButton>
      <StatusMessage state={state} />
    </form>
  );
}

export function InquiryForm() {
  const { state, pending, ref, onSubmit } = useServerForm(submitInquiry);
  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">Your Name</span>
          <input name="name" type="text" required maxLength={120} autoComplete="name" placeholder="e.g. Karthik Subramanian" className="field" />
        </label>
        <label>
          <span className="field-label">Company Name</span>
          <input name="company" type="text" required maxLength={160} autoComplete="organization" placeholder="e.g. Sri Murugan Auto Parts" className="field" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>
          <span className="field-label">Work Email</span>
          <div className="relative">
            <Icon name="mail" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input name="email" type="email" required inputMode="email" autoComplete="email" placeholder="procurement@company.in" className="field pl-10" />
          </div>
        </label>
        <label>
          <span className="field-label">Phone Number</span>
          <input name="phone" type="tel" required maxLength={30} inputMode="tel" autoComplete="tel" placeholder="+91 98400 00000" className="field mono" />
        </label>
      </div>
      <label className="block">
        <span className="field-label">Component Specifications &amp; Quantity</span>
        <textarea name="message" rows={4} required maxLength={4000} className="field" placeholder="Material grade (CRCA, SS304, GI), sheet thickness in mm, and estimated monthly volume..." />
      </label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-sm text-on-surface-variant">Response within 1 business day.</span>
        <SubmitButton pending={pending} className="btn-primary">Send Inquiry</SubmitButton>
      </div>
      <StatusMessage state={state} />
    </form>
  );
}
