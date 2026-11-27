"use client";

import { startTransition, useActionState } from "react";
import type { ActionState } from "@/app/admin/actions";

// Submits without clearing the fields, so nothing typed is lost if saving fails.
export function useAdminForm(action: (state: ActionState, form: FormData) => Promise<ActionState>) {
  const [state, dispatch, pending] = useActionState(action, {});
  const submit = (data: FormData) => startTransition(() => dispatch(data));
  const onSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit(new FormData(event.currentTarget));
  };
  return { state, pending, submit, onSubmit };
}
