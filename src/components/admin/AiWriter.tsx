"use client";

import { useEffect, useState } from "react";
import { writeCopy } from "@/app/admin/actions";
import { shrink } from "./shrink";
import { Status } from "./ui";
import { useAdminForm } from "./useAdminForm";

// Small enough to be quick and cheap to send, large enough to show design details.
const AI_SIDE = 1024;

// Fills the description (and an empty name) from the main photo. Nothing is saved until the form is.
export function AiWriter({ form, image }: { form: React.RefObject<HTMLFormElement | null>; image?: string }) {
  const { state, pending, submit } = useAdminForm(writeCopy);
  const [problem, setProblem] = useState("");
  const [preparing, setPreparing] = useState(false);
  const copy = state.copy;
  const input = (name: string) => form.current!.elements.namedItem(name) as HTMLInputElement;

  const write = async () => {
    setProblem("");
    setPreparing(true);
    try {
      const chosen = input("photo").files?.[0];
      let file = chosen;
      if (!file && image) {
        const response = await fetch(image);
        if (!response.ok) throw new Error("Photo not found");
        file = new File([await response.blob()], "photo.jpg");
      }
      if (!file) {
        setProblem("Choose the main photo first.");
        return;
      }
      const data = new FormData();
      data.set("photo", await shrink(file, AI_SIDE));
      for (const name of ["name", "category", "description"]) data.set(name, input(name).value);
      submit(data);
    } catch {
      setProblem("Could not read that photo. Choose a JPG or PNG.");
    } finally {
      setPreparing(false);
    }
  };

  const fill = (name: string, value: string) => {
    input(name).value = value;
  };

  // Puts each new draft into the form.
  useEffect(() => {
    if (!copy) return;
    fill("description", copy.description);
    if (!input("name").value.trim()) fill("name", copy.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a new draft should change the fields
  }, [copy]);

  const busy = preparing || pending;
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-blush p-3">
      <button type="button" onClick={write} disabled={busy} className="press min-h-11 self-start rounded-full bg-plum px-5 text-sm font-semibold text-white disabled:opacity-60">
        {busy ? "Writing…" : "✨ Write with AI"}
      </button>
      <p className="text-xs text-neutral-600">Uses the main photo, category and anything already typed in the description, such as fabric or length. It replaces the description.</p>
      {problem && <Status state={{ error: problem }} />}
      <Status state={state} />
      {copy?.name && (
        <button type="button" onClick={() => fill("name", copy.name)} className="press min-h-11 self-start text-left text-sm font-semibold text-plum underline">
          Use suggested name: {copy.name}
        </button>
      )}
    </div>
  );
}
