"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="press rounded-full border border-plum px-5 py-2.5 text-sm font-semibold text-plum">
      Print receipt
    </button>
  );
}
