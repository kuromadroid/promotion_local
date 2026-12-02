"use client";

import { useState } from "react";

export function CopyBox({
  title,
  description,
  text,
  rows = 12,
}: {
  title: string;
  description: string;
  text: string;
  rows?: number;
}) {
  const [value, setValue] = useState(text);
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="rounded-2xl border border-(--color-line) bg-white p-5">
      <div className="mb-3 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-(--color-navy)">{title}</h2>
          <p className="mt-1 text-xs leading-5 text-(--color-ink-soft)">{description}</p>
        </div>
        <button
          type="button"
          onClick={copy}
          className="shrink-0 rounded-lg bg-(--color-coral) px-4 py-2 text-sm font-bold text-white hover:bg-(--color-coral-deep)"
        >
          {copied ? "コピーしました" : "コピー"}
        </button>
      </div>
      <textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        rows={rows}
        className="w-full rounded-lg border border-(--color-line) bg-(--color-snow) p-3 font-mono text-xs leading-5 text-(--color-ink)"
      />
    </section>
  );
}
