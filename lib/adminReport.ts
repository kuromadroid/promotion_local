import "server-only";
import { supabaseAdmin } from "@/lib/supabase/adminClient";
import {
  AnalyticsPeriod,
  AnalyticsScope,
  RestaurantAnalytics,
  getAnalyticsOverview,
  getRestaurantAnalytics,
} from "@/lib/adminAnalytics";

const PAGE_SIZE = 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

export interface ReportLanguage {
  language: string;
  /** Guests (sessions) who opened the restaurant page in this language. */
  sessions: number;
}

export interface RestaurantReport {
  period: AnalyticsPeriod;
  previousPeriod: AnalyticsPeriod;
  current: RestaurantAnalytics;
  previous: RestaurantAnalytics;
  languages: ReportLanguage[];
  coupon: { openSessions: number; uses: number };
  /** Guests who opened the Sapporo Bites guide at any hotel (site-wide), now and in the comparison period. */
  siteSessions: { current: number; previous: number };
}

function dateKey(utcMs: number) {
  return new Date(utcMs + JST_OFFSET_MS).toISOString().slice(0, 10);
}

/**
 * The period of the same length just before `period`. "先月" maps to the month
 * before it, so month-over-month reads naturally.
 */
export function previousPeriodOf(period: AnalyticsPeriod): AnalyticsPeriod {
  const start = Date.parse(period.start ?? "");
  const end = Date.parse(period.end ?? "");
  if (Number.isNaN(start) || Number.isNaN(end)) {
    throw new Error("A report needs a period with a start and an end");
  }

  if (period.key === "last_month" || period.key === "this_month") {
    const startDate = new Date(start + JST_OFFSET_MS);
    const prevStart =
      Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth() - 1, 1) - JST_OFFSET_MS;
    // "今月" so far is compared with the same number of days of last month.
    const prevEnd = period.key === "last_month" ? start : Math.min(start, prevStart + (end - start));
    return {
      key: "custom",
      label: "前月",
      start: new Date(prevStart).toISOString(),
      end: new Date(prevEnd).toISOString(),
      startDate: dateKey(prevStart),
      endDate: dateKey(prevEnd - DAY_MS),
    };
  }

  const length = end - start;
  return {
    key: "custom",
    label: "前の期間",
    start: new Date(start - length).toISOString(),
    end: new Date(start).toISOString(),
    startDate: dateKey(start - length),
    endDate: dateKey(start - DAY_MS),
  };
}

async function demoHotelIds() {
  const { data, error } = await supabaseAdmin.from("hotels").select("id").eq("is_demo", true);
  if (error) throw error;
  return new Set((data ?? []).map((row) => row.id as string));
}

/** Languages of page views and coupon opens/uses for one restaurant in the period. */
async function getLanguageAndCoupon(
  restaurantId: string,
  period: AnalyticsPeriod,
  scope: AnalyticsScope
) {
  const demoIds = await demoHotelIds();
  const rows: Array<{
    event_name: string;
    hotel_id: string | null;
    language: string | null;
    session_id: string | null;
  }> = [];

  for (let from = 0; ; from += PAGE_SIZE) {
    let query = supabaseAdmin
      .from("events")
      .select("event_name, hotel_id, language, session_id")
      .eq("restaurant_id", restaurantId)
      .in("event_name", ["restaurant_detail_view", "coupon_open", "coupon_use"])
      .order("id", { ascending: true })
      .range(from, from + PAGE_SIZE - 1);
    if (period.start) query = query.gte("occurred_at", period.start);
    if (period.end) query = query.lt("occurred_at", period.end);
    const { data, error } = await query;
    if (error) throw error;
    rows.push(...((data ?? []) as typeof rows));
    if (!data || data.length < PAGE_SIZE) break;
  }

  const languageSessions = new Map<string, Set<string>>();
  const couponSessions = new Set<string>();
  let uses = 0;

  for (const row of rows) {
    const isDemo = row.hotel_id !== null && demoIds.has(row.hotel_id);
    if ((scope === "demo") !== isDemo) continue;

    if (row.event_name === "coupon_use") {
      uses += 1;
    } else if (row.event_name === "coupon_open") {
      if (row.session_id) couponSessions.add(row.session_id);
    } else if (row.session_id) {
      const language = row.language ?? "unknown";
      let set = languageSessions.get(language);
      if (!set) languageSessions.set(language, (set = new Set()));
      set.add(row.session_id);
    }
  }

  const languages = [...languageSessions]
    .map(([language, set]) => ({ language, sessions: set.size }))
    .sort((a, b) => b.sessions - a.sessions);

  return { languages, coupon: { openSessions: couponSessions.size, uses } };
}

export async function getRestaurantReport(
  restaurantId: string,
  period: AnalyticsPeriod,
  scope: AnalyticsScope = "live"
): Promise<RestaurantReport> {
  const previousPeriod = previousPeriodOf(period);
  const [current, previous, extras, overview, previousOverview] = await Promise.all([
    getRestaurantAnalytics(restaurantId, period, scope),
    getRestaurantAnalytics(restaurantId, previousPeriod, scope),
    getLanguageAndCoupon(restaurantId, period, scope),
    getAnalyticsOverview(period, scope),
    getAnalyticsOverview(previousPeriod, scope),
  ]);
  return {
    period,
    previousPeriod,
    current,
    previous,
    ...extras,
    siteSessions: { current: overview.summary.siteSessions, previous: previousOverview.summary.siteSessions },
  };
}
