# お店に送るレポート画像（ReportCard）のデザインルール

管理画面の「レポートDM」（`/admin/reports`）で、店舗と期間を選ぶと作られる1枚画像です。
DMに添付して、掲載店舗のオーナー様に毎月送ります。

## デザインの正解

**`work/report-card-mock.html`（Codexで作成した雛形）の見た目が正解**です。
`ReportCard.tsx` はこの雛形のマークアップとCSSをそのまま移したもので、雛形の固定テキストを `ReportCardData` の値に置き換えているだけです。
デザインを変えるときは、先に雛形を直し、その差分を `ReportCard.tsx` の `CSS` とマークアップに同じように反映してください。`ReportCard.tsx` の中だけでデザインを変えないこと。

## 仕組み

| ファイル | 役割 |
|---|---|
| `work/report-card-mock.html` | デザインの雛形（正解） |
| `components/admin/report/ReportCard.tsx` | 雛形を移したカード（1080×1280px）。CSSは `.sbr` の中だけに効く |
| `lib/reportCardData.ts` | カードに渡すデータの型 `ReportCardData` と見本データ |
| `components/admin/report/ReportExporter.tsx` | プレビュー表示と PNG 保存（html-to-image は保存ボタンを押した時だけ読み込む） |
| `app/dev/report-card/page.dev.tsx` | 開発時だけの確認ページ（`.dev.tsx` は `next dev` でしか読み込まれず、本番ビルドに含まれない） |

## 確認方法

```bash
npm run dev
```

- `http://localhost:3000/dev/report-card?sample=mock` … 雛形と同じ数字のカードを原寸（1080×1280）で表示。雛形と見比べる
- `http://localhost:3000/dev/report-card?sample=mock&ui=1` … 管理画面と同じプレビューと「PNG画像を保存」ボタン
- `sample` は `mock` / `default` / `long`（長い店名・ホテル9軒・5桁の数字）/ `noBreakdown` / `oneBreakdown` / `empty`

## 組み込みの約束（公開サイトを重くしない）

- `ReportCard.tsx` と `ReportExporter.tsx` を import してよいのは、管理画面のレポートDM（`app/admin/(dashboard)/reports/page.tsx`）と開発用の確認ページだけ。公開ページ（`app/h/**`、`app/page.tsx` など）や共通の layout から import しない。
- `html-to-image` は `ReportExporter` の保存処理の中で `import("html-to-image")` として読み込む。ファイルの先頭で import しない。
- 外部フォント・外部画像・地図API・fetch は使わない。フォントは雛形と同じシステムフォントの指定。

## データとの対応（雛形の固定テキスト → 実データ）

| 雛形 | 実データ |
|---|---|
| 「2026年11月」「先月11月の掲載結果」 | `periodLabel`（月単位なら「先月○月の掲載結果」、それ以外は「<期間>の掲載結果」） |
| 店名 | `restaurantName` + 「様」 |
| 来店につながる行動をした宿泊者 | `metrics.highIntent` |
| 全体のアクセス | `metrics.views` + `metrics.maps` の合計（雛形の 1,555 = 1,234 + 321 に合わせている） |
| 貴店のページを見た人数／Googleマップで調べた人 | `metrics.views` / `metrics.maps` |
| 前月比 | `comparisonLabel` と `changePercent`。比較できない時は「前月比 -」 |
| アクセスの内訳 | 予約・電話・Instagram のうち1件以上のものだけ。3つとも0件なら見出しごと出さない。クーポンのカードは出さない |
| 見ている人の言語 | `languages`（空なら欄ごと出さない）。棒の長さは最大の言語を100%とした比率 |
| ホテル | `hotels` の名前だけ（表示回数は出さない）。見出しは「貴店を掲載しているホテル」。4軒以上は2軒＋「ほか N 軒」 |

## 雛形から変えている所（長いデータで崩れないための調整だけ）

- 店名が1行に収まらない時だけ文字を小さくする（最小30px。それでも長ければ2行）。
- 「来店につながる行動」が7文字（123,456）以上、「全体のアクセス」が6文字（12,345）以上の時だけ数字を小さくする。
- 雛形どおりの長さのデータでは、これらは働かず、雛形と同じ見た目になる。
