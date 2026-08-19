"use client";

import { useEffect, useRef } from "react";

export default function ConfirmModal({
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/50 px-4"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-sm rounded-sm border border-ink/15 bg-index p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-title" className="font-display text-xl text-ink">
          {title}
        </h3>
        <p className="mt-2 text-sm text-ink-soft">{body}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="rounded-sm border border-ink/20 px-4 py-2 font-mono text-[12px] uppercase tracking-wide text-ink"
          >
            Cancel
          </button>
          <button
            ref={confirmRef}
            onClick={onConfirm}
            className="rounded-sm bg-ink px-4 py-2 font-mono text-[12px] uppercase tracking-wide text-index"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
