import { SAMPLE_REPORT_CARDS } from "@/lib/reportCardData";
import { ReportCard } from "@/components/admin/report/ReportCard";
import { ReportExporter } from "@/components/admin/report/ReportExporter";

/**
 * Development-only preview of the report card with sample data, so its design
 * can be checked without logging in or a database. The `.dev.tsx` extension
 * keeps it out of production builds (see next.config.ts).
 *
 * /dev/report-card?sample=long        … the card at full size (1080×1280)
 * /dev/report-card?sample=long&ui=1   … the admin preview with the PNG save button
 * samples: mock (the numbers of work/report-card-mock.html), default, long, noBreakdown, oneBreakdown, empty
 */
export default async function ReportCardPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ ui?: string; sample?: string }>;
}) {
  const { ui, sample } = await searchParams;
  const data = SAMPLE_REPORT_CARDS[sample ?? "default"] ?? SAMPLE_REPORT_CARDS.default;

  if (ui === "1") {
    return (
      <div className="mx-auto w-full max-w-xl p-6">
        <ReportExporter data={data} fileName={`report-${sample ?? "default"}.png`} />
      </div>
    );
  }
  return (
    <div data-report-card-root style={{ width: 1080 }}>
      <ReportCard data={data} />
    </div>
  );
}
