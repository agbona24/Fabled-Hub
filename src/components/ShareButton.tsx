"use client";

import { useState } from "react";
import { ShareIcon } from "./icons";

// Opens the phone's share menu, or copies the link where there is none.
export function ShareButton({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied");
      }
    } catch (error) {
      // Closing the share menu is not a problem.
      if (!(error instanceof DOMException && error.name === "AbortError")) setMessage("Could not share this link");
    }
  };

  return (
    <div className="flex items-center gap-3">
      <button type="button" onClick={share} className="press flex items-center gap-2 rounded-full border border-rose bg-white px-4 py-2 text-sm font-semibold text-plum">
        <ShareIcon className="size-4" />
        Share
      </button>
      <span aria-live="polite" className="text-sm text-neutral-600">{message}</span>
    </div>
  );
}
