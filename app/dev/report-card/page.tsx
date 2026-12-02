import { notFound } from "next/navigation";
import { SAMPLE_REPORT_CARD_DATA } from "@/lib/reportCardData";
import { ReportCard } from "@/components/admin/report/ReportCard";
import { ReportExporter } from "@/components/admin/report/ReportExporter";

/**
 * Development-only preview of the report card with sample data, so its design
 * can be checked without logging in to the admin screen or connecting to the
 * database. Not available in production.
 *
 * /dev/report-card        … the card at full size (1080×1350), for screenshots
 * /dev/report-card?ui=1   … the admin preview with the PNG save button
 */
export default async function ReportCardPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ ui?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { ui } = await searchParams;

  if (ui === "1") {
    return (
      <div className="mx-auto w-full max-w-xl p-6">
        <ReportExporter data={SAMPLE_REPORT_CARD_DATA} fileName="report-sample.png" />
      </div>
    );
  }
  return <ReportCard data={SAMPLE_REPORT_CARD_DATA} />;
}
