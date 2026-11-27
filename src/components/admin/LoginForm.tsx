"use client";

import { useSearchParams } from "next/navigation";
import { login } from "@/app/admin/actions";
import { button, field, Status } from "./ui";
import { useAdminForm } from "./useAdminForm";

export function LoginForm() {
  const { state, pending, onSubmit } = useAdminForm(login);
  const next = useSearchParams().get("next") ?? "";
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />
      <label className="text-sm font-semibold">
        Password
        <input type="password" name="password" required autoComplete="current-password" className={`mt-1 ${field}`} />
      </label>
      <Status state={state} />
      <button type="submit" disabled={pending} className={button}>{pending ? "Checking…" : "Sign in"}</button>
    </form>
  );
}
