import type { RestaurantReport } from "@/lib/adminReport";
import { changePercent, reportPeriodLabel, topLanguages } from "@/lib/reportText";

/**
 * Everything the report image (components/admin/report/ReportCard.tsx) shows.
 * This is the contract between the data side and the card's design: the card
 * only reads these fields and never fetches anything itself.
 */
export interface ReportMetric {
  /** Distinct guests (sessions) in the period. */
  value: number;
  /** Same metric in the comparison period. */
  previous: number;
  /** Percent change vs. the comparison period, rounded; null when previous is 0. */
  changePercent: number | null;
}

export interface ReportCardData {
  restaurantName: string;
  /** "2026年11月" for a whole month, otherwise "2026年11月3日〜12月2日". */
  periodLabel: string;
  /** What the change is measured against: "前月" or "前の期間". */
  comparisonLabel: string;
  metrics: {
    /** Opened the restaurant's page. */
    views: ReportMetric;
    /** Tapped Google Maps (directions). */
    maps: ReportMetric;
    /** Opened the reservation page. */
    reservations: ReportMetric;
    /** Tapped the phone number. */
    phone: ReportMetric;
    /** Opened the restaurant's Instagram. */
    instagram: ReportMetric;
    /** Did at least one of maps / reservation / phone — "来店につながる行動". */
    highIntent: ReportMetric;
  };
  /** Null when the restaurant's coupon was neither opened nor used in the period. */
  coupon: { openSessions: number; uses: number } | null;
  /** Up to 3 languages of the guests who viewed the page, share in % of all viewers. */
  languages: Array<{ label: string; share: number }>;
  /** Hotels whose guide currently lists the restaurant. */
  hotels: string[];
}

function metric(value: number, previous: number): ReportMetric {
  return { value, previous, changePercent: changePercent(value, previous) };
}

export function buildReportCardData(report: RestaurantReport, restaurantName: string): ReportCardData {
  const { current: c, previous: p } = report;
  const couponUsed = report.coupon.openSessions > 0 || report.coupon.uses > 0;
  return {
    restaurantName,
    periodLabel: reportPeriodLabel(report),
    comparisonLabel: report.previousPeriod.label,
    metrics: {
      views: metric(c.viewSessions, p.viewSessions),
      maps: metric(c.mapSessions, p.mapSessions),
      reservations: metric(c.reservationSessions, p.reservationSessions),
      phone: metric(c.phoneSessions, p.phoneSessions),
      instagram: metric(c.instagramSessions, p.instagramSessions),
      highIntent: metric(c.highIntentSessions, p.highIntentSessions),
    },
    coupon: couponUsed ? report.coupon : null,
    languages: topLanguages(report).map((l) => ({ label: l.name, share: l.share })),
    hotels: c.listingHotels.map((h) => h.name),
  };
}

/** Sample data for checking the card's design without real numbers. */
export const SAMPLE_REPORT_CARD_DATA: ReportCardData = {
  restaurantName: "札幌らーめん 雪あかり 本店",
  periodLabel: "2026年11月",
  comparisonLabel: "前月",
  metrics: {
    views: metric(1234, 1100),
    maps: metric(321, 297),
    reservations: metric(45, 0),
    phone: metric(12, 15),
    instagram: metric(67, 60),
    highIntent: metric(356, 324),
  },
  coupon: { openSessions: 40, uses: 18 },
  languages: [
    { label: "英語", share: 52 },
    { label: "韓国語", share: 24 },
    { label: "中国語（繁体字）", share: 13 },
  ],
  hotels: ["ホテルマイステイズ札幌すすきの", "KOKO HOTEL 札幌大通", "JRイン札幌"],
};
