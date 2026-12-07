"use client";

import Link from "next/link";
import { useState } from "react";
import { signIn } from "@/app/actions/actions";
import { Icon, Logo, StatusMessage, SubmitButton } from "@/components/ui";
import { useServerForm } from "@/components/use-server-form";

export function LoginForm({ next, notice, demo }: { next: string; notice?: string; demo: boolean }) {
  const { state, pending, ref, onSubmit } = useServerForm(signIn, { resetOnSuccess: false });
  const [show, setShow] = useState(false);

  return (
    <div className="card w-full max-w-md p-6 shadow-overlay sm:p-8">
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-20 shrink-0 items-center justify-center text-brand-navy">
          <Logo />
        </span>
        <div>
          <h1 className="text-2xl font-semibold text-primary">Admin Portal Sign In</h1>
          <p className="text-sm text-on-surface-variant">Sign in to upload and manage VK Industries components.</p>
        </div>
      </div>

      <form ref={ref} onSubmit={onSubmit} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next} />
        {notice && <StatusMessage state={{ ok: false, message: notice }} />}
        {demo && (
          <p className="rounded border border-outline-variant bg-surface-low px-3 py-2 text-sm text-on-surface-variant">
            Demo mode is on: anyone can sign in as admin with any credentials (even blank). Data is not persistent.
          </p>
        )}
        <label className="block">
          <span className="field-label">Admin Email</span>
          <div className="relative">
            <Icon name="mail" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input name="email" type={demo ? "text" : "email"} required={!demo} inputMode="email" autoComplete="email" placeholder="vkindustries2728@gmail.com" className="field pl-10" />
          </div>
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center justify-between">
            <span className="text-sm font-semibold">Password</span>
            <Link href="mailto:vkindustries2728@gmail.com?subject=Admin%20password%20reset" className="text-sm text-brand-navy hover:underline">
              Forgot password?
            </Link>
          </span>
          <div className="relative">
            <Icon name="lock" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-outline" />
            <input name="password" type={show ? "text" : "password"} required={!demo} autoComplete="current-password" placeholder="Enter your password" className="field px-10" />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center text-outline hover:text-primary"
            >
              <Icon name={show ? "visibility_off" : "visibility"} />
            </button>
          </div>
        </label>
        <SubmitButton pending={pending} className="btn-primary w-full">Sign In to Admin</SubmitButton>
        {state && !state.ok && <StatusMessage state={state} />}
      </form>
    </div>
  );
}
