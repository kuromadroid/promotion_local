import Link from "next/link";
import { AnalyticsSearchParams, resolveAnalyticsPeriod } from "@/lib/adminAnalytics";
import { getRestaurantReport } from "@/lib/adminReport";
import { buildDmText, changeLabel, reportFigures, reportPeriodLabel } from "@/lib/reportText";
import { buildReportCardData } from "@/lib/reportCardData";
import { ReportExporter } from "@/components/admin/report/ReportExporter";
import { getRestaurantOptions } from "../coupons/restaurantOptions";
import { CopyBox } from "./CopyBox";

const PERIOD_OPTIONS = [
  { key: "last_month", label: "先月（月次レポート）" },
  { key: "this_month", label: "今月（途中まで）" },
  { key: "30d", label: "過去30日" },
  { key: "custom", label: "期間を指定" },
];

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<AnalyticsSearchParams>;
}) {
  const params = await searchParams;
  const requestedPeriod = firstValue(params.period);
  const periodKey = PERIOD_OPTIONS.some((o) => o.key === requestedPeriod) ? requestedPeriod! : "last_month";
  // Customer reports always count real hotels only (demo hotels excluded).
  const period = resolveAnalyticsPeriod({ ...params, period: periodKey });
  const restaurants = await getRestaurantOptions();
  const restaurantId = firstValue(params.restaurant) ?? "";
  const restaurant = restaurants.find((r) => r.id === restaurantId);
  const report = restaurant ? await getRestaurantReport(restaurant.id, period, "live") : null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-[0.16em] text-(--color-coral-deep)">REPORT DM</p>
        <h1 className="mt-1 text-2xl font-black text-(--color-navy)">お店に送る計測レポート</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-(--color-ink-soft)">
          店舗と期間を選ぶと、お店に送るレポート画像と、一緒に送るDMの文面を作ります。
          数字は本番ホテル経由のアクセスだけです（デモホテルは含みません）。
        </p>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-3 rounded-2xl border border-(--color-line) bg-white p-4">
        <label className="text-xs font-medium text-(--color-ink-soft)">
          店舗
          <select
            name="restaurant"
            defaultValue={restaurantId}
            required
            className="mt-1 block min-w-56 rounded-lg border border-(--color-line) bg-white px-3 py-2 text-sm text-(--color-ink)"
          >
            <option value="" disabled>
              選んでください
            </option>
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-(--color-ink-soft)">
          期間
          <select
            name="period"
            defaultValue={period.key}
            className="mt-1 block rounded-lg border border-(--color-line) bg-white px-3 py-2 text-sm text-(--color-ink)"
          >
            {PERIOD_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-(--color-ink-soft)">
          開始日（期間を指定のとき）
          <input
            type="date"
            name="start"
            defaultValue={period.startDate}
            className="mt-1 block rounded-lg border border-(--color-line) bg-white px-3 py-2 text-sm text-(--color-ink)"
          />
        </label>
        <label className="text-xs font-medium text-(--color-ink-soft)">
          終了日
          <input
            type="date"
            name="end"
            defaultValue={period.endDate}
            className="mt-1 block rounded-lg border border-(--color-line) bg-white px-3 py-2 text-sm text-(--color-ink)"
          />
        </label>
        <button
          type="submit"
          className="rounded-lg bg-(--color-navy) px-4 py-2 text-sm font-bold text-white hover:bg-(--color-coral-deep)"
        >
          レポートを作る
        </button>
      </form>

      {restaurant && report && (
        <>
          <section className="rounded-2xl border border-(--color-line) bg-white p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-sm font-bold text-(--color-navy)">
                {restaurant.name}・{reportPeriodLabel(report)}
              </h2>
              <Link
                href={`/admin/analytics/restaurants/${encodeURIComponent(restaurant.id)}?period=${period.key}${
                  period.key === "custom" ? `&start=${period.startDate}&end=${period.endDate}` : ""
                }`}
                className="text-xs font-bold text-(--color-ink-soft) hover:text-(--color-coral-deep)"
              >
                詳しい数字を見る →
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {reportFigures(report).map((f) => (
                <div key={f.label} className="rounded-xl bg-(--color-snow-muted) p-3">
                  <div className="text-xl font-black tabular-nums text-(--color-navy)">
                    {f.value.toLocaleString()}
                    <span className="ml-0.5 text-xs font-bold">{f.unit}</span>
                  </div>
                  <div className="mt-1 text-[11px] leading-4 text-(--color-ink-soft)">{f.label}</div>
                  <div className="mt-1 text-[11px] font-bold text-(--color-coral-deep)">
                    {changeLabel(f.value, f.previous, report.previousPeriod.label)}
                  </div>
                </div>
              ))}
            </div>
            {report.current.viewSessions === 0 && (
              <p className="mt-4 rounded-lg bg-[#fff5f1] p-3 text-xs text-(--color-coral-deep)">
                この期間はお店のページを見た人がいません。送る前に期間を確認してください。
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-(--color-line) bg-white p-5">
            <h2 className="text-sm font-bold text-(--color-navy)">① レポート画像</h2>
            <p className="mt-1 mb-4 text-xs leading-5 text-(--color-ink-soft)">
              上の数字から作った画像です。保存してDMに添付してください。
            </p>
            <ReportExporter
              key={`card-${restaurant.id}-${period.startDate}-${period.endDate}`}
              data={buildReportCardData(report, restaurant.name)}
              fileName={`report-${restaurant.id}-${period.startDate}.png`}
            />
          </section>
          <CopyBox
            key={`dm-${restaurant.id}-${period.startDate}-${period.endDate}`}
            title="② DMの文面"
            description="画像と一緒に送る文章です。ここで直接書き換えてからコピーできます。"
            text={buildDmText(report, restaurant.name)}
            rows={14}
          />
        </>
      )}
    </div>
  );
}
