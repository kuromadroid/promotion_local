import type { CSSProperties, ReactNode } from "react";
import type { ReportCardData, ReportMetric } from "@/lib/reportCardData";

/**
 * The customer report image, drawn as a fixed 1080×1280px card and saved as
 * PNG by ReportExporter. Design only: every number and name comes from `data`.
 *
 * Only the admin "レポートDM" screen (and the dev-only preview) import this.
 * Rules: docs/report-card-design.md. No external fonts, images or fetches.
 */
export const REPORT_CARD_WIDTH = 1080;
export const REPORT_CARD_HEIGHT = 1280;

const NAVY = "#1e2a4a";
const NAVY_DEEP = "#141d34";
const CORAL = "#e8623f";
const CORAL_SOFT = "#fdebe5";
const GOLD = "#c9a25d";
const SNOW = "#faf9f6";
const SNOW_MUTED = "#f1efe8";
const LINE = "#e4e1da";
const MUTED = "#5b6270";

const PAD_X = 64;
const CONTENT_WIDTH = REPORT_CARD_WIDTH - PAD_X * 2;

const JP_FONT = 'var(--font-zen-kaku), "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
const NUMBER_FONT = `var(--font-inter-tight), ${JP_FONT}`;

/** Rough rendered width of `text` at `fontSize`: full-width glyphs ≈ 1em, others ≈ 0.6em. */
function textWidth(text: string, fontSize: number) {
  let em = 0;
  for (const ch of text) em += /[\u0000-ÿ]/.test(ch) ? 0.6 : 1;
  return em * fontSize;
}

/** Largest size at which the restaurant name fits in two lines. */
function nameFontSize(name: string) {
  for (const size of [56, 50, 44, 38]) {
    if (textWidth(name, size) <= CONTENT_WIDTH * 2 - size * 3) return size;
  }
  return 32;
}

/**
 * How many hotel chips fit in `maxRows` rows of `width`, keeping room for a
 * "ほか N 軒" chip when some are left out.
 */
function visibleHotelCount(hotels: string[], width: number, maxRows: number) {
  const chipWidth = (name: string) => Math.min(width, textWidth(name, CHIP_FONT) + 32);
  const fits = (count: number, withMore: boolean) => {
    const chips = hotels.slice(0, count).map(chipWidth);
    if (withMore) chips.push(chipWidth("ほか 99 軒"));
    let rows = 1;
    let used = 0;
    for (const w of chips) {
      // A name longer than the row wraps inside its chip and takes two rows.
      const height = w >= width ? 2 : 1;
      if (used > 0 && used + w > width) {
        rows += 1;
        used = 0;
      }
      rows += height - 1;
      used += w + CHIP_GAP;
    }
    return rows <= maxRows;
  };
  if (fits(hotels.length, false)) return hotels.length;
  let count = hotels.length - 1;
  while (count > 1 && !fits(count, true)) count -= 1;
  return count;
}

const CHIP_FONT = 20;
const CHIP_GAP = 10;

function changeText(metric: ReportMetric, comparisonLabel: string) {
  if (metric.changePercent === null) return null;
  if (metric.changePercent === 0) return `${comparisonLabel}と同じ`;
  return `${comparisonLabel}比 ${metric.changePercent > 0 ? "+" : ""}${metric.changePercent}%`;
}

function Change({ metric, label, onDark = false }: { metric: ReportMetric; label: string; onDark?: boolean }) {
  const text = changeText(metric, label);
  if (!text) return null;
  const up = (metric.changePercent ?? 0) > 0;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        alignSelf: "flex-start",
        gap: 6,
        padding: "4px 12px",
        borderRadius: 999,
        fontSize: 18,
        fontWeight: 700,
        lineHeight: 1.2,
        whiteSpace: "nowrap",
        background: onDark ? "rgba(255,255,255,0.14)" : up ? CORAL_SOFT : SNOW_MUTED,
        color: onDark ? "#fff" : up ? CORAL : MUTED,
      }}
    >
      {up && (
        <svg width="12" height="11" viewBox="0 0 12 11" aria-hidden="true">
          <path d="M6 0l6 11H0z" fill="currentColor" />
        </svg>
      )}
      {text}
    </span>
  );
}

function Number({ value, size, color }: { value: number; size: number; color: string }) {
  return (
    <span style={{ display: "flex", alignItems: "baseline", gap: 8, color, whiteSpace: "nowrap" }}>
      <span
        style={{ fontFamily: NUMBER_FONT, fontSize: size, fontWeight: 900, lineHeight: 1, letterSpacing: "-0.02em" }}
      >
        {value.toLocaleString()}
      </span>
      <span style={{ fontSize: Math.round(size * 0.3), fontWeight: 700, lineHeight: 1 }}>人</span>
    </span>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        fontSize: 22,
        fontWeight: 700,
        color: NAVY,
        lineHeight: 1.3,
      }}
    >
      <span style={{ width: 6, height: 22, borderRadius: 3, background: GOLD }} />
      {children}
    </div>
  );
}

function StatCard({
  label,
  metric,
  comparisonLabel,
  numberSize,
  third = false,
}: {
  label: string;
  metric: ReportMetric;
  comparisonLabel: string;
  numberSize: number;
  /** Fixed one-third width, so one or two cards do not stretch across the row. */
  third?: boolean;
}) {
  return (
    <div
      style={{
        flex: third ? "0 0 calc((100% - 32px) / 3)" : 1,
        minWidth: 0,
        background: "#fff",
        border: `1px solid ${LINE}`,
        borderRadius: 20,
        padding: "18px 22px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      <span style={{ fontSize: 19, fontWeight: 700, color: MUTED, lineHeight: 1.35, whiteSpace: "nowrap" }}>
        {label}
      </span>
      <Number value={metric.value} size={numberSize} color={NAVY} />
      <Change metric={metric} label={comparisonLabel} />
    </div>
  );
}

function Languages({ languages }: { languages: ReportCardData["languages"] }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
      <SectionTitle>見ている人の言語</SectionTitle>
      {languages.map((l) => (
        <div key={l.label} style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <div
            style={{ display: "flex", justifyContent: "space-between", fontSize: 19, fontWeight: 700, lineHeight: 1.3 }}
          >
            <span style={{ color: NAVY }}>{l.label}</span>
            <span style={{ fontFamily: NUMBER_FONT, color: CORAL }}>{l.share}%</span>
          </div>
          <div style={{ height: 9, borderRadius: 5, background: SNOW_MUTED, overflow: "hidden" }}>
            <div
              style={{
                width: `${Math.max(2, Math.min(100, l.share))}%`,
                height: "100%",
                borderRadius: 5,
                background: CORAL,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function Hotels({ hotels, width }: { hotels: string[]; width: number }) {
  const shown = visibleHotelCount(hotels, width, 3);
  const rest = hotels.length - shown;
  const chip: CSSProperties = {
    maxWidth: "100%",
    padding: "5px 14px",
    borderRadius: 999,
    background: SNOW_MUTED,
    color: NAVY,
    fontSize: CHIP_FONT,
    fontWeight: 700,
    lineHeight: 1.35,
    overflowWrap: "anywhere",
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
      <SectionTitle>掲載中のホテル（{hotels.length}軒）</SectionTitle>
      <div style={{ display: "flex", flexWrap: "wrap", gap: CHIP_GAP }}>
        {hotels.slice(0, shown).map((name) => (
          <span key={name} style={chip}>
            {name}
          </span>
        ))}
        {rest > 0 && <span style={{ ...chip, background: "transparent", color: MUTED }}>ほか {rest} 軒</span>}
      </div>
    </div>
  );
}

export function ReportCard({ data }: { data: ReportCardData }) {
  const { metrics, comparisonLabel } = data;
  const breakdown = [
    { label: "予約ページを開いた人", metric: metrics.reservations },
    { label: "電話をかけようとした人", metric: metrics.phone },
    { label: "Instagramを見た人", metric: metrics.instagram },
  ].filter((item) => item.metric.value > 0);
  const nameSize = nameFontSize(data.restaurantName);
  const hasLanguages = data.languages.length > 0;
  const hasHotels = data.hotels.length > 0;
  const bothColumns = hasLanguages && hasHotels;
  // Inside the panel: 28px padding and 1px border on each side, 40px between columns.
  const panelInner = CONTENT_WIDTH - 2 * 28 - 2;
  const columnWidth = bothColumns ? (panelInner - 40) / 2 : panelInner;

  return (
    <div
      style={{
        width: REPORT_CARD_WIDTH,
        height: REPORT_CARD_HEIGHT,
        overflow: "hidden",
        background: SNOW,
        color: NAVY,
        fontFamily: JP_FONT,
        padding: `44px ${PAD_X}px 36px`,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        boxSizing: "border-box",
        fontSynthesis: "none",
      }}
    >
      <header style={{ flexShrink: 0, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 30, fontWeight: 900, letterSpacing: "0.02em", lineHeight: 1.2 }}>Sapporo Bites</span>
        <span style={{ fontSize: 18, fontWeight: 700, color: MUTED, lineHeight: 1.2 }}>
          ホテル宿泊者向け飲食店ガイド
        </span>
      </header>

      <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: 10 }}>
        <span
          style={{
            alignSelf: "flex-start",
            padding: "5px 18px",
            borderRadius: 999,
            background: CORAL,
            color: "#fff",
            fontSize: 23,
            fontWeight: 700,
            lineHeight: 1.3,
          }}
        >
          {data.headline}
        </span>
        <div
          data-report-name
          style={{
            fontSize: nameSize,
            fontWeight: 900,
            lineHeight: 1.3,
            overflowWrap: "anywhere",
          }}
        >
          {data.restaurantName}
          <span style={{ fontSize: Math.round(nameSize * 0.6), fontWeight: 700, marginLeft: 12 }}>様</span>
        </div>
      </div>

      {/* The hero takes spare height up to a limit; the rest is centred below it. */}
      <section
        style={{
          flexGrow: 1,
          flexShrink: 0,
          maxHeight: 500,
          background: `linear-gradient(135deg, ${NAVY} 0%, ${NAVY_DEEP} 100%)`,
          color: "#fff",
          borderRadius: 30,
          padding: "28px 40px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 16,
        }}
      >
        <span style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.35 }}>来店につながる行動をした宿泊者</span>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24 }}>
          <Number value={metrics.highIntent.value} size={metrics.highIntent.value >= 100000 ? 112 : 128} color="#fff" />
          <Change metric={metrics.highIntent} label={comparisonLabel} onDark />
        </div>
        <span style={{ fontSize: 18, color: "rgba(255,255,255,0.78)", lineHeight: 1.4 }}>
          Googleマップで道順を調べる・予約ページを開く・電話をかける、のいずれかをした人数
        </span>
      </section>

      <div
        style={{
          flexGrow: 1,
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", gap: 16 }}>
          <StatCard
            label="全体のアクセス"
            metric={metrics.siteSessions}
            comparisonLabel={comparisonLabel}
            numberSize={46}
          />
          <StatCard
            label="貴店のページを見た人"
            metric={metrics.views}
            comparisonLabel={comparisonLabel}
            numberSize={46}
          />
          <StatCard
            label="Googleマップで調べた人"
            metric={metrics.maps}
            comparisonLabel={comparisonLabel}
            numberSize={46}
          />
        </div>

        {breakdown.length > 0 && (
          <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            <SectionTitle>アクセスの内訳</SectionTitle>
            <div style={{ display: "flex", gap: 16 }}>
              {breakdown.map((item) => (
                <StatCard
                  key={item.label}
                  label={item.label}
                  metric={item.metric}
                  comparisonLabel={comparisonLabel}
                  numberSize={36}
                  third
                />
              ))}
            </div>
          </div>
        )}

        {(hasLanguages || hasHotels) && (
          <div
            style={{
              flexShrink: 0,
              display: "flex",
              gap: 40,
              background: "#fff",
              border: `1px solid ${LINE}`,
              borderRadius: 20,
              padding: "20px 28px",
            }}
          >
            {hasLanguages && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <Languages languages={data.languages} />
              </div>
            )}
            {hasHotels && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <Hotels hotels={data.hotels} width={columnWidth} />
              </div>
            )}
          </div>
        )}
      </div>

      <footer style={{ flexShrink: 0, fontSize: 15, color: MUTED, lineHeight: 1.5, whiteSpace: "nowrap" }}>
        人数は同じ人の重複を除いた数です。全体のアクセスは、掲載ホテルでSapporo Bitesを開いた宿泊者の数です。
      </footer>
    </div>
  );
}
