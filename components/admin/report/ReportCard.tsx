import type { ReportCardData, ReportMetric } from "@/lib/reportCardData";

/**
 * The customer report image, a fixed 1080×1280px card saved as PNG by
 * ReportExporter.
 *
 * The design is the Codex mock-up (work/report-card-mock.html), ported as is:
 * same markup, same CSS (scoped under `.sbr`). Only the mock's fixed text is
 * replaced with `data`. Do not restyle here; change the mock-up first.
 *
 * Only the admin "レポートDM" screen (and the dev-only preview) import this.
 * Uses system fonts only: no external fonts, images or fetches.
 */
export const REPORT_CARD_WIDTH = 1080;
export const REPORT_CARD_HEIGHT = 1280;

/**
 * The mock-up's stylesheet, scoped under `.sbr`. The mock's page-preview
 * scaffolding (`.report` margin and scale(.5)) is left out. `line-height:
 * normal` restores the browser default the mock was designed with, which the
 * admin screen's global CSS would otherwise change.
 */
const CSS = `
.sbr{--red:#d83b21;--red-dark:#a72c1a;--ink:#1a1a1c;--muted:#59595c;--line:#d9d9db;--snow:#f5f5f5;--gold:#f4cb6a;
  color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans JP","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif;line-height:normal;
  width:1080px;height:1280px;background:#fff;overflow:hidden;display:flex;flex-direction:column}
.sbr *{box-sizing:border-box}
.sbr .top{height:128px;flex:none;background:var(--red);color:#fff;border-top:10px solid #ae2f1b;padding:0 64px;display:flex;align-items:center;justify-content:space-between}.sbr .brand{font-size:36px;font-weight:900;letter-spacing:.02em}.sbr .period{text-align:right;font-size:21px;font-weight:800;line-height:1.35}.sbr .period strong{color:var(--gold);font-size:25px}
.sbr main{padding:36px 64px 0;display:flex;flex-direction:column;gap:22px;flex:1;min-height:0}.sbr .intro{display:flex;align-items:flex-end;justify-content:space-between;gap:24px}.sbr .kicker{margin:0 0 9px;color:var(--red);font-size:22px;font-weight:900;letter-spacing:.04em}.sbr .intro h1{margin:0;font-size:49px;line-height:1.18;font-weight:900;letter-spacing:-.02em}.sbr .intro-note{padding-bottom:7px;color:var(--muted);font-size:18px;font-weight:700;white-space:nowrap}
.sbr .hero{display:grid;grid-template-columns:1.2fr .8fr;gap:14px;min-height:282px}.sbr .intent-card{background:var(--red);color:#fff;border-radius:14px;padding:28px 38px 25px;display:flex;flex-direction:column}.sbr .eyebrow{font-size:24px;font-weight:900;line-height:1.3}.sbr .intent-card .number{display:flex;align-items:baseline;gap:14px;margin-top:auto}.sbr .number strong{font-size:122px;line-height:.88;letter-spacing:-.065em;font-weight:900}.sbr .number span{font-size:37px;font-weight:900}.sbr .intent-sub{margin-top:16px;font-size:19px;font-weight:800}.sbr .change{display:inline-flex;align-items:center;align-self:flex-start;margin-top:13px;padding:7px 14px;border-radius:5px;background:#fff;color:var(--red-dark);font-size:19px;font-weight:900}
.sbr .access-card{border:3px solid var(--ink);border-radius:14px;padding:26px 30px 24px;display:flex;flex-direction:column}.sbr .access-card .eyebrow{color:var(--red)}.sbr .access-card .number{margin-top:14px}.sbr .access-card .number strong{font-size:86px}.sbr .access-card .number span{font-size:29px}.sbr .access-copy{margin:8px 0 17px;color:var(--muted);font-size:17px;font-weight:800}.sbr .access-list{margin-top:auto;display:grid;grid-template-columns:1fr 1fr;gap:16px}.sbr .access-list div{border-top:2px solid var(--ink);padding-top:8px}.sbr .access-list b{display:block;font-size:16px;line-height:1.35}.sbr .access-list span{font-size:25px;font-weight:900}.sbr .access-list i{font-size:15px;font-style:normal;color:var(--red);margin-left:5px}
.sbr .detail-title{display:flex;align-items:center;gap:12px;font-size:23px;font-weight:900}.sbr .detail-title:before{content:"";width:9px;height:25px;background:var(--red);border-radius:2px}.sbr .detail-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.sbr .detail{min-height:138px;background:var(--snow);border-radius:10px;padding:17px 18px 14px;border-top:5px solid var(--ink)}.sbr .detail h2{margin:0;min-height:43px;font-size:19px;line-height:1.35;font-weight:900}.sbr .detail p{display:flex;align-items:baseline;gap:5px;margin:8px 0 0}.sbr .detail strong{font-size:48px;line-height:1;font-weight:900;letter-spacing:-.05em}.sbr .detail p span{font-size:19px;font-weight:900}.sbr .detail .delta{margin-top:7px;color:var(--red);font-size:16px;font-weight:900}.sbr .detail .delta.muted{color:var(--muted)}
.sbr .bottom{display:block}.sbr .panel{border:2px solid var(--line);border-radius:11px;padding:18px 24px}.sbr .panel h2{margin:0 0 13px;font-size:24px;line-height:1.25;font-weight:900}.sbr .language{display:grid;grid-template-columns:150px 1fr 56px;gap:12px;align-items:center;margin:10px 0}.sbr .language b{font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sbr .bar{height:15px;background:#e5e5e5;border-radius:2px;overflow:hidden}.sbr .bar i{display:block;height:100%;background:var(--red)}.sbr .bar.gray i{background:#626264}.sbr .bar.dark i{background:var(--ink)}.sbr .language strong{text-align:right;font-size:20px;font-weight:900}
.sbr .hotels{padding:0 2px}.sbr .hotels h2{margin:0 0 10px;font-size:23px;font-weight:900}.sbr .hotel-list{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.sbr .hotel{min-width:0;padding:13px 15px 12px;background:#fff;color:var(--red-dark);border:1px solid var(--line);border-left:5px solid var(--red);border-radius:8px}.sbr .hotel b{display:block;color:var(--red-dark);font-size:17px;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sbr footer{flex:none;margin:20px 64px 18px;padding-top:11px;border-top:2px solid var(--line);display:flex;justify-content:space-between;color:var(--muted);font-size:17px;font-weight:800}
`;

/** Bar colours of the language rows, in the mock's order. */
const BAR_CLASSES = ["bar", "bar gray", "bar dark"];

/** Hotels shown in the three-column list (one row, as in the mock). */
const MAX_HOTELS = 3;

function signed(percent: number) {
  return percent > 0 ? `+${percent}%` : percent < 0 ? `${percent}%` : "±0%";
}

/** "2026年11月" → "先月11月の掲載結果"; any other period → "<period>の掲載結果". */
function kickerText(periodLabel: string) {
  const month = periodLabel.match(/^\d{4}年(\d{1,2})月$/)?.[1];
  return month ? `先月${month}月の掲載結果` : `${periodLabel}の掲載結果`;
}

/** Rough rendered width of `text` at `fontSize`: full-width glyphs ≈ 1em, others ≈ 0.6em. */
function textWidth(text: string, fontSize: number) {
  let em = 0;
  for (const ch of text) em += /[\u0000-\u00ff]/.test(ch) ? 0.6 : 1;
  return em * fontSize;
}

/**
 * Overflow guards. They return undefined (the mock's own size) for the data
 * the mock was designed for, and only step a size down when the text would
 * otherwise wrap or push the card past 1280px.
 */
// Width left for the name: content 952px − 24px gap − "ホテル宿泊者への届き方" (≈198px).
const NAME_WIDTH = 952 - 24 - 198;
function nameFontSize(name: string) {
  const width = textWidth(`${name} 様`, 49);
  if (width <= NAME_WIDTH) return undefined;
  return Math.max(30, Math.floor((49 * NAME_WIDTH) / width));
}
/** Scales a number down once it has more characters than the mock's box holds. */
function numberFontSize(text: string, mockSize: number, fitsChars: number) {
  return text.length <= fitsChars ? undefined : Math.floor((mockSize * fitsChars) / text.length);
}

function changeLine(metric: ReportMetric, comparisonLabel: string) {
  return metric.changePercent === null ? `${comparisonLabel}比 -` : `${comparisonLabel}比 ${signed(metric.changePercent)}`;
}

export function ReportCard({ data }: { data: ReportCardData }) {
  const { metrics, comparisonLabel } = data;
  const details = [
    { label: "予約ページを開いた人", metric: metrics.reservations },
    { label: "電話をかけようとした人", metric: metrics.phone },
    { label: "Instagramを見た人", metric: metrics.instagram },
  ].filter((item) => item.metric.value > 0);
  // In the mock, 全体のアクセス (1,555) is the sum of the two figures listed under it.
  const totalAccess = metrics.views.value + metrics.maps.value;
  const maxShare = Math.max(1, ...data.languages.map((l) => l.share));
  const hotels =
    data.hotels.length > MAX_HOTELS
      ? [...data.hotels.slice(0, MAX_HOTELS - 1), `ほか ${data.hotels.length - (MAX_HOTELS - 1)} 軒`]
      : data.hotels;

  return (
    <article className="sbr">
      <style>{CSS}</style>
      <header className="top">
        <div className="brand">Sapporo Bites</div>
        <div className="period">
          掲載レポート
          <br />
          <strong>{data.periodLabel}</strong>
        </div>
      </header>
      <main>
        <section className="intro">
          <div>
            <p className="kicker">{kickerText(data.periodLabel)}</p>
            <h1 data-report-name style={{ fontSize: nameFontSize(data.restaurantName) }}>
              {data.restaurantName} 様
            </h1>
          </div>
          <div className="intro-note">ホテル宿泊者への届き方</div>
        </section>

        <section className="hero">
          <article className="intent-card">
            <div className="eyebrow">来店につながる行動をした宿泊者</div>
            <div className="number">
              <strong style={{ fontSize: numberFontSize(metrics.highIntent.value.toLocaleString(), 122, 6) }}>
                {metrics.highIntent.value.toLocaleString()}
              </strong>
              <span>人</span>
            </div>
            <div className="intent-sub">Googleマップ・予約・電話のいずれかを使った人数</div>
            <span className="change">{changeLine(metrics.highIntent, comparisonLabel)}</span>
          </article>
          <article className="access-card">
            <div className="eyebrow">全体のアクセス</div>
            <div className="number">
              <strong style={{ fontSize: numberFontSize(totalAccess.toLocaleString(), 86, 5) }}>
                {totalAccess.toLocaleString()}
              </strong>
              <span>人</span>
            </div>
            <div className="access-copy">貴店に興味を持って見に来た人数</div>
            <div className="access-list">
              {[
                { label: "貴店のページを見た人数", metric: metrics.views },
                { label: "Googleマップで調べた人", metric: metrics.maps },
              ].map((item) => (
                <div key={item.label}>
                  <b>{item.label}</b>
                  <span>
                    {item.metric.value.toLocaleString()}人
                    {item.metric.changePercent !== null && <i>{signed(item.metric.changePercent)}</i>}
                  </span>
                </div>
              ))}
            </div>
          </article>
        </section>

        {details.length > 0 && (
          <section>
            <div className="detail-title">アクセスの内訳</div>
            <div className="detail-grid">
              {details.map((item) => (
                <article key={item.label} className="detail">
                  <h2>{item.label}</h2>
                  <p>
                    <strong>{item.metric.value.toLocaleString()}</strong>
                    <span>人</span>
                  </p>
                  <div className={item.metric.changePercent === null ? "delta muted" : "delta"}>
                    {changeLine(item.metric, comparisonLabel)}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {data.languages.length > 0 && (
          <section className="bottom">
            <article className="panel">
              <h2>見ている人の言語</h2>
              {data.languages.map((l, index) => (
                <div key={l.label} className="language">
                  <b>{l.label}</b>
                  <div className={BAR_CLASSES[index] ?? "bar"}>
                    <i style={{ width: `${Math.round((l.share / maxShare) * 100)}%` }} />
                  </div>
                  <strong>{l.share}%</strong>
                </div>
              ))}
            </article>
          </section>
        )}

        {hotels.length > 0 && (
          <section className="hotels">
            <h2>貴店を掲載しているホテル</h2>
            <div className="hotel-list">
              {hotels.map((name) => (
                <div key={name} className="hotel">
                  <b>{name}</b>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
      <footer>
        <span>人数は同じ人の重複を除いた数です。</span>
        <span>Sapporo Bites</span>
      </footer>
    </article>
  );
}
