import type { ReportCardData, ReportMetric } from "@/lib/reportCardData";

/**
 * The customer report image, drawn as a fixed 1080×1350px card and saved as
 * PNG by ReportExporter. Design only: all numbers come from `data`.
 *
 * This is the file to redesign. Keep the contract in lib/reportCardData.ts
 * and the rules in docs/report-card-design.md.
 */
export const REPORT_CARD_WIDTH = 1080;
export const REPORT_CARD_HEIGHT = 1350;

const NAVY = "#1e2a4a";
const CORAL = "#e8623f";
const GOLD = "#c9a25d";
const SNOW = "#faf9f6";
const MUTED = "#5b6270";

function Change({ metric, label }: { metric: ReportMetric; label: string }) {
  if (metric.changePercent === null) return null;
  const sign = metric.changePercent > 0 ? "+" : "";
  return (
    <span style={{ fontSize: 22, fontWeight: 700, color: metric.changePercent >= 0 ? CORAL : MUTED }}>
      {label}比 {sign}
      {metric.changePercent}%
    </span>
  );
}

function SmallMetric({ label, metric, comparisonLabel }: { label: string; metric: ReportMetric; comparisonLabel: string }) {
  return (
    <div style={{ background: "#fff", borderRadius: 24, padding: "28px 32px", display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 24, fontWeight: 700, color: MUTED }}>{label}</span>
      <span style={{ fontSize: 72, fontWeight: 900, color: NAVY, lineHeight: 1.1 }}>
        {metric.value.toLocaleString()}
        <span style={{ fontSize: 28, marginLeft: 6 }}>人</span>
      </span>
      <Change metric={metric} label={comparisonLabel} />
    </div>
  );
}

export function ReportCard({ data }: { data: ReportCardData }) {
  const { metrics, comparisonLabel } = data;
  const small = [
    { label: "お店のページを見た人", metric: metrics.views },
    { label: "Googleマップで調べた人", metric: metrics.maps },
    { label: "予約ページを開いた人", metric: metrics.reservations },
    { label: "電話をかけようとした人", metric: metrics.phone },
  ].filter((m, i) => i < 2 || m.metric.value > 0);

  return (
    <div
      style={{
        width: REPORT_CARD_WIDTH,
        height: REPORT_CARD_HEIGHT,
        background: SNOW,
        color: NAVY,
        fontFamily: 'var(--font-zen-kaku), "Noto Sans JP", "Hiragino Kaku Gothic ProN", sans-serif',
        padding: 72,
        display: "flex",
        flexDirection: "column",
        gap: 36,
        boxSizing: "border-box",
      }}
    >
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontSize: 34, fontWeight: 900, letterSpacing: "0.02em" }}>Sapporo Bites</span>
        <span style={{ fontSize: 24, fontWeight: 700, color: GOLD }}>掲載レポート・{data.periodLabel}</span>
      </header>

      <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.3 }}>{data.restaurantName} 様</div>

      <div style={{ background: NAVY, color: "#fff", borderRadius: 32, padding: "40px 48px", display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={{ fontSize: 28, fontWeight: 700 }}>来店につながる行動をした宿泊者</span>
        <span style={{ fontSize: 140, fontWeight: 900, lineHeight: 1, color: "#fff" }}>
          {metrics.highIntent.value.toLocaleString()}
          <span style={{ fontSize: 44, marginLeft: 10 }}>人</span>
        </span>
        <span style={{ fontSize: 22, color: "rgba(255,255,255,0.75)" }}>Googleマップ・予約ページ・電話のいずれかを使った人数</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {small.map((m) => (
          <SmallMetric key={m.label} label={m.label} metric={m.metric} comparisonLabel={comparisonLabel} />
        ))}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 24, fontWeight: 700 }}>
        {data.languages.length > 0 && (
          <span>見ている人の言語：{data.languages.map((l) => `${l.label} ${l.share}%`).join("・")}</span>
        )}
        {data.coupon && (
          <span>
            クーポンを開いた人：{data.coupon.openSessions.toLocaleString()}人（「使用する」{data.coupon.uses.toLocaleString()}回）
          </span>
        )}
        {data.hotels.length > 0 && <span style={{ color: MUTED }}>掲載ホテル：{data.hotels.join("・")}</span>}
      </div>

      <footer style={{ marginTop: "auto", fontSize: 18, color: MUTED }}>
        人数は同じ人の重複を除いた数です。集計：Sapporo Bites
      </footer>
    </div>
  );
}
