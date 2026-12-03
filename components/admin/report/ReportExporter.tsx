"use client";

import { useEffect, useRef, useState } from "react";
import type { ReportCardData } from "@/lib/reportCardData";
import { REPORT_CARD_HEIGHT, REPORT_CARD_WIDTH, ReportCard } from "./ReportCard";

/**
 * Shows the report card scaled to fit, and saves it as a full-size PNG.
 * The PNG is taken from an unscaled copy kept off screen, like the old sales
 * image tool did with html2canvas. html-to-image is loaded only when the save
 * button is pressed, so it is never part of any page's initial JavaScript.
 */
export function ReportExporter({ data, fileName }: { data: ReportCardData; fileName: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.4);
  const [status, setStatus] = useState<{ error: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / REPORT_CARD_WIDTH);
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    return () => observer.disconnect();
  }, []);

  async function save() {
    if (!exportRef.current) return;
    setBusy(true);
    setStatus(null);
    try {
      const [{ toPng }] = await Promise.all([import("html-to-image"), document.fonts.ready]);
      const url = await toPng(exportRef.current, {
        width: REPORT_CARD_WIDTH,
        height: REPORT_CARD_HEIGHT,
        pixelRatio: 1,
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      link.click();
      setStatus({ error: false, text: "画像を保存しました。" });
    } catch (e) {
      console.error(e);
      setStatus({ error: true, text: "画像を作れませんでした。もう一度お試しください。" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div
        ref={frameRef}
        className="relative mx-auto w-full max-w-md overflow-hidden rounded-lg border border-(--color-line)"
        style={{ aspectRatio: `${REPORT_CARD_WIDTH} / ${REPORT_CARD_HEIGHT}` }}
      >
        <div style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: REPORT_CARD_WIDTH }}>
          <ReportCard data={data} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="rounded-lg bg-(--color-coral) px-5 py-2.5 text-sm font-bold text-white hover:bg-(--color-coral-deep) disabled:opacity-50"
        >
          {busy ? "作成中…" : "PNG画像を保存"}
        </button>
        {status && (
          <span className={`text-sm font-bold ${status.error ? "text-red-600" : "text-green-700"}`}>{status.text}</span>
        )}
      </div>

      <div aria-hidden="true" style={{ position: "fixed", left: -10000, top: 0, pointerEvents: "none" }}>
        <div ref={exportRef}>
          <ReportCard data={data} />
        </div>
      </div>
    </div>
  );
}
