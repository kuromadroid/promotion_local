import type { RestaurantReport } from "@/lib/adminReport";

export const LANGUAGE_NAMES: Record<string, string> = {
  ja: "日本語",
  en: "英語",
  "zh-CN": "中国語（簡体字）",
  "zh-TW": "中国語（繁体字）",
  ko: "韓国語",
};

export interface ReportFigure {
  label: string;
  value: number;
  previous: number;
  unit: string;
}

function formatDateJa(dateKey: string, withYear: boolean) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return withYear ? `${year}年${month}月${day}日` : `${month}月${day}日`;
}

/** "2026年11月" for a whole month, otherwise "2026年11月3日〜12月2日". */
export function reportPeriodLabel(report: RestaurantReport) {
  const { period } = report;
  if (period.key === "last_month") {
    const [year, month] = period.startDate.split("-").map(Number);
    return `${year}年${month}月`;
  }
  const sameYear = period.startDate.slice(0, 4) === period.endDate.slice(0, 4);
  return `${formatDateJa(period.startDate, true)}〜${formatDateJa(period.endDate, !sameYear)}`;
}

/**
 * Heading of the report card: "先月11月の掲載結果" for last month,
 * "12月（3日まで）の掲載結果" for this month so far, otherwise the dates.
 */
export function reportHeadline(report: RestaurantReport) {
  const { period } = report;
  const [, month] = period.startDate.split("-").map(Number);
  if (period.key === "last_month") return `先月${month}月の掲載結果`;
  if (period.key === "this_month") {
    const [, , day] = period.endDate.split("-").map(Number);
    return `${month}月（${day}日まで）の掲載結果`;
  }
  return `${reportPeriodLabel(report)}の掲載結果`;
}

/** Customer-facing figures, in display order. Zero-valued optional figures are left out. */
export function reportFigures(report: RestaurantReport): ReportFigure[] {
  const { current: c, previous: p } = report;
  const figures: Array<ReportFigure & { always?: boolean }> = [
    { label: "お店のページを見た人", value: c.viewSessions, previous: p.viewSessions, unit: "人", always: true },
    { label: "Googleマップで道順を調べた人", value: c.mapSessions, previous: p.mapSessions, unit: "人", always: true },
    { label: "予約ページを開いた人", value: c.reservationSessions, previous: p.reservationSessions, unit: "人" },
    { label: "電話をかけようとした人", value: c.phoneSessions, previous: p.phoneSessions, unit: "人" },
    { label: "Instagramを見た人", value: c.instagramSessions, previous: p.instagramSessions, unit: "人" },
  ];
  return figures.filter((f) => f.always || f.value > 0);
}

/** Percent change from `previous`, or null when there is nothing to compare against. */
export function changePercent(value: number, previous: number) {
  return previous === 0 ? null : Math.round(((value - previous) / previous) * 100);
}

export function changeLabel(value: number, previous: number, previousLabel: string) {
  // No comparison against zero: "+∞%" or "no data" reads badly in a customer report.
  if (previous === 0) return "";
  const diff = value - previous;
  const percent = Math.round((diff / previous) * 100);
  if (diff === 0) return `${previousLabel}と同じ`;
  return `${previousLabel}比 ${diff > 0 ? "+" : ""}${percent}%`;
}

export function topLanguages(report: RestaurantReport) {
  const total = report.languages.reduce((sum, l) => sum + l.sessions, 0);
  if (total === 0) return [];
  return report.languages
    .filter((l) => l.language !== "unknown")
    .slice(0, 3)
    .map((l) => ({
      name: LANGUAGE_NAMES[l.language] ?? l.language,
      share: Math.round((l.sessions / total) * 100),
    }));
}

/** Text of the DM that goes with the image. */
export function buildDmText(report: RestaurantReport, restaurantName: string) {
  const periodLabel = reportPeriodLabel(report);
  const previousLabel = report.previousPeriod.label;
  const figures = reportFigures(report);
  const languages = topLanguages(report);

  const lines = [
    `${restaurantName} 様`,
    "",
    "いつもお世話になっております。Sapporo Bitesです。",
    `${periodLabel}の掲載レポートをお送りします。`,
    "",
    ...figures.map((f) => {
      const change = changeLabel(f.value, f.previous, previousLabel);
      return `・${f.label}：${f.value.toLocaleString()}${f.unit}${change ? `（${change}）` : ""}`;
    }),
  ];
  if (report.coupon.openSessions > 0 || report.coupon.uses > 0) {
    lines.push(
      `・クーポンを開いた人：${report.coupon.openSessions.toLocaleString()}人（「使用する」${report.coupon.uses.toLocaleString()}回）`
    );
  }
  if (languages.length > 0) {
    lines.push(`・見ている人の言語：${languages.map((l) => `${l.name} ${l.share}%`).join("、")}`);
  }
  lines.push(
    "",
    "詳しくは添付の画像をご覧ください。",
    "掲載内容の変更やご要望がありましたら、お気軽にこちらへご返信ください。",
    "引き続きよろしくお願いいたします。"
  );
  return lines.join("\n");
}
