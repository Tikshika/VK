"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent } from "react";
import type { ActionState } from "@/lib/types";

// Submits through a transition instead of <form action> so React 19 does not wipe
// the user's input when validation fails; the form is reset only on success.
export function useServerForm(
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>,
  { resetOnSuccess = true }: { resetOnSuccess?: boolean } = {},
) {
  const [state, dispatch, pending] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
  return { state, pending, ref, onSubmit };
}
