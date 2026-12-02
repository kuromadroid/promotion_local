import type { RestaurantReport } from "@/lib/adminReport";

const LANGUAGE_NAMES: Record<string, string> = {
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

export function changeLabel(value: number, previous: number, previousLabel: string) {
  // No comparison against zero: "+∞%" or "no data" reads badly in a customer report.
  if (previous === 0) return "";
  const diff = value - previous;
  const percent = Math.round((diff / previous) * 100);
  if (diff === 0) return `${previousLabel}と同じ`;
  return `${previousLabel}比 ${diff > 0 ? "+" : ""}${percent}%`;
}

function topLanguages(report: RestaurantReport) {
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

/** Prompt to paste into ChatGPT, which draws the one-page report image. */
export function buildImagePrompt(report: RestaurantReport, restaurantName: string) {
  const periodLabel = reportPeriodLabel(report);
  const previousLabel = report.previousPeriod.label;
  const figures = reportFigures(report);
  const highIntent = report.current.highIntentSessions;
  const languages = topLanguages(report);
  const hotels = report.current.listingHotels.map((h) => h.name);

  const lines = [
    "飲食店のオーナー様に送る、月次の集客レポート画像を1枚作ってください。",
    "",
    "## デザイン",
    "- 縦長 1080×1350px（スマホのDMでそのまま読めるサイズ）",
    "- 新規営業で使っている一枚資料と同じテイスト。参考画像を添付した場合は、そのレイアウト・色・フォントの雰囲気に合わせてください",
    "- サービス名「Sapporo Bites」（札幌のホテル宿泊者向け飲食店ガイド）を上部に小さく入れる",
    "- 色：ネイビー #1E2A4A を基調、強調はコーラル #E8623F、アクセントにゴールド #C9A25D、背景はオフホワイト #FAF9F6",
    "- 日本語の文字は大きく、読みやすいゴシック体。数字は特に大きく目立たせる",
    "- 写真や人物は入れず、アイコンと数字中心のシンプルなインフォグラフィック",
    "",
    "## 載せる内容（文字と数字はこの通りに。ここにない数字は作らないこと）",
    `- タイトル：「${restaurantName} 様　${periodLabel} 掲載レポート」`,
    `- メインの数字：「ホテル宿泊者のうち ${highIntent.toLocaleString()} 人が、来店につながる行動（地図・予約・電話）をしました」`,
    "- 数字カード：",
    ...figures.map((f) => {
      const change = changeLabel(f.value, f.previous, previousLabel);
      return `  - ${f.label}：${f.value.toLocaleString()}${f.unit}${change ? `（${change}）` : ""}`;
    }),
  ];

  if (report.coupon.openSessions > 0 || report.coupon.uses > 0) {
    lines.push(
      `  - クーポンを開いた人：${report.coupon.openSessions.toLocaleString()}人／「使用する」が押された回数：${report.coupon.uses.toLocaleString()}回`
    );
  }
  if (languages.length > 0) {
    lines.push(
      `- 見ている人の言語（円グラフか横棒）：${languages.map((l) => `${l.name} ${l.share}%`).join("、")}`
    );
  }
  if (hotels.length > 0) {
    lines.push(`- 掲載中のホテル：${hotels.join("、")}`);
  }
  lines.push(
    "- 下部に小さく注記：「人数は同じ人の重複を除いた数です。集計：Sapporo Bites」",
    "",
    "数字・店名・ホテル名は一字一句変えずに入れてください。"
  );
  return lines.join("\n");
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
