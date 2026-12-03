import type { RestaurantReport } from "@/lib/adminReport";
import { changePercent, reportHeadline, reportPeriodLabel, topLanguages } from "@/lib/reportText";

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
  /** Card heading: "先月11月の掲載結果" for last month, otherwise the period. */
  headline: string;
  /** "2026年11月" for a whole month, otherwise "2026年11月3日〜12月2日". */
  periodLabel: string;
  /** What the change is measured against: "前月" or "前の期間". */
  comparisonLabel: string;
  metrics: {
    /** Guests who opened the Sapporo Bites guide at any listed hotel (site-wide, not just this restaurant). */
    siteSessions: ReportMetric;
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
  /** Null when the restaurant's coupon was neither opened nor used in the period. Not shown on the card. */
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
    headline: reportHeadline(report),
    periodLabel: reportPeriodLabel(report),
    comparisonLabel: report.previousPeriod.label,
    metrics: {
      siteSessions: metric(report.siteSessions.current, report.siteSessions.previous),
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

const SAMPLE_DEFAULT: ReportCardData = {
  restaurantName: "札幌らーめん 雪あかり 本店",
  headline: "先月11月の掲載結果",
  periodLabel: "2026年11月",
  comparisonLabel: "前月",
  metrics: {
    siteSessions: metric(8420, 7910),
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

/**
 * Sample data for checking the card's design without real numbers, including
 * the edge cases it must survive (long names, many hotels, empty data).
 */
export const SAMPLE_REPORT_CARDS: Record<string, ReportCardData> = {
  default: SAMPLE_DEFAULT,
  /** The numbers of the design mock-up (work/report-card-mock.html), for comparing the card with it. */
  mock: { ...SAMPLE_DEFAULT, metrics: { ...SAMPLE_DEFAULT.metrics, instagram: metric(0, 0) } },
  long: {
    ...SAMPLE_DEFAULT,
    restaurantName: "炭火焼肉と北海道ジンギスカン 大通公園西七丁目 はなれ別邸 本館",
    metrics: {
      ...SAMPLE_DEFAULT.metrics,
      siteSessions: metric(128450, 99120),
      views: metric(23456, 20011),
      maps: metric(10987, 9000),
      highIntent: metric(12345, 11000),
      reservations: metric(1234, 1000),
      phone: metric(987, 1200),
      instagram: metric(4321, 4000),
    },
    hotels: [
      "ホテルマイステイズプレミア札幌パーク",
      "ダイワロイネットホテル札幌すすきの",
      "ホテルモントレーエーデルホフ札幌",
      "ANAクラウンプラザホテル札幌",
      "KOKO HOTEL 札幌すすきの 2nd",
      "ホテルマイステイズ札幌中島公園別館",
      "ニューオータニイン札幌",
      "JRイン札幌北2条",
      "東横INN札幌駅北口",
    ],
  },
  noBreakdown: {
    ...SAMPLE_DEFAULT,
    restaurantName: "スープカレー 雪",
    metrics: {
      ...SAMPLE_DEFAULT.metrics,
      reservations: metric(0, 3),
      phone: metric(0, 0),
      instagram: metric(0, 0),
    },
    languages: [{ label: "英語", share: 100 }],
  },
  oneBreakdown: {
    ...SAMPLE_DEFAULT,
    metrics: { ...SAMPLE_DEFAULT.metrics, reservations: metric(0, 0), instagram: metric(0, 0) },
    hotels: ["JRイン札幌"],
  },
  empty: {
    restaurantName: "居酒屋 はじまり",
    headline: "先月11月の掲載結果",
    periodLabel: "2026年11月",
    comparisonLabel: "前月",
    metrics: {
      siteSessions: metric(0, 0),
      views: metric(0, 0),
      maps: metric(0, 0),
      reservations: metric(0, 0),
      phone: metric(0, 0),
      instagram: metric(0, 0),
      highIntent: metric(0, 0),
    },
    coupon: null,
    languages: [],
    hotels: [],
  },
};

export const SAMPLE_REPORT_CARD_DATA = SAMPLE_DEFAULT;
