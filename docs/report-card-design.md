# お店に送るレポート画像（ReportCard）のデザインルール

管理画面の「レポートDM」（`/admin/reports`）で、店舗と期間を選ぶと作られる1枚画像です。
DMに添付して、掲載店舗のオーナー様に毎月送ります。

## 仕組み

| ファイル | 役割 | 変更してよいか |
|---|---|---|
| `components/admin/report/ReportCard.tsx` | 画像のデザイン（1080×1280px のカード） | **デザインはここだけで行う** |
| `lib/reportCardData.ts` | カードに渡すデータの型 `ReportCardData` と見本データ | 型は変えない（見本データの追加はOK） |
| `components/admin/report/ReportExporter.tsx` | プレビュー表示と PNG 保存（html-to-image は保存ボタンを押した時だけ読み込む） | 原則変えない |
| `app/dev/report-card/page.dev.tsx` | 開発時だけの確認ページ（`.dev.tsx` は `next dev` でしか読み込まれず、本番ビルドに含まれない） | 必要なら見本の切り替えを足してよい |

## 確認方法

```bash
npm run dev
```

- `http://localhost:3000/dev/report-card?sample=default` … 見本データのカードを原寸（1080×1280）で表示
- `http://localhost:3000/dev/report-card?sample=default&ui=1` … 管理画面と同じプレビューと「PNG画像を保存」ボタン
- `sample` は `default` / `long`（長い店名・ホテル9軒・大きな数字）/ `noBreakdown`（予約・電話・Instagramすべて0）/ `oneBreakdown` / `empty`（すべて0・言語とホテルなし）

ログインやデータベース接続は不要です。保存したPNGを開いて、画面と同じ見た目になっているかを必ず確認してください。

## 組み込みの約束（公開サイトを重くしない）

- `ReportCard.tsx` と `ReportExporter.tsx` を import してよいのは、管理画面のレポートDM（`app/admin/(dashboard)/reports/page.tsx`）と開発用の確認ページだけ。公開ページ（`app/h/**`、`app/page.tsx` など）や共通の layout から import しない。
- `html-to-image` は `ReportExporter` の保存処理の中で `import("html-to-image")` として読み込む。ファイルの先頭で import しない。

## 表示の仕様

- 見出しは `data.headline`（先月なら「先月11月の掲載結果」）。
- 主役は「来店につながる行動をした宿泊者」（`metrics.highIntent`）。
- その下に「全体のアクセス」（`metrics.siteSessions`）・「貴店のページを見た人」・「Googleマップで調べた人」。
- 「アクセスの内訳」：予約・電話・Instagram は0件ならカード自体を出さない。3つとも0件なら見出しごと出さない。
- クーポン欄は出さない（`data.coupon` はカードでは使わない）。
- 見ている人の言語は、データがある時だけ出す。
- ホテル欄は `data.hotels` のホテル名だけ。入りきらない分は「ほか N 軒」。ホテル別の表示回数はデータにないので出さない。

## 守ること

1. **大きさは固定**：外枠は幅1080px・高さ1280px。`REPORT_CARD_WIDTH` / `REPORT_CARD_HEIGHT` を変えない。中身がはみ出さないこと。
2. **数字はすべて `data` から**：数字・店名・期間・ホテル名をデザインに直接書かない。
3. **外部の読み込みをしない**：外部の画像・フォント・スクリプト・地図API、`fetch` は使わない（PNG化で欠けたり、CORSで失敗するため）。アイコンはインラインSVGで描く。
4. **フォント**：サイトで読み込み済みの `var(--font-zen-kaku)`（Zen Kaku Gothic New、700/900）と `var(--font-inter-tight)`（Inter Tight、900。数字向け）を使う。
5. **スタイル**：インラインスタイルかTailwindのクラスで書く。`position: fixed`、`backdrop-filter`、`mix-blend-mode`、CSSアニメーションは、PNGにうまく写らないことがあるので使わない。
6. **値が0・空のとき**：
   - `metrics.*.changePercent` が `null` の場合は、前月比を表示しない。
   - `languages` / `hotels` が空の場合は、その欄を出さない。
   - 予約・電話・Instagram が0のときは、カードを出さない（「0人」が並ぶと、お店に悪い印象を与えるため）。
7. **長い文字に耐える**：店名は20文字程度、ホテルは5件以上、ホテル名は25文字程度まで来ることがある。折り返し・省略・縮小のどれかで、枠からはみ出さないようにする。
8. **表現**：お店のオーナー様が読む資料。専門用語（セッション、CVR、High Intent など）は使わない。数字の単位は「人」。下部に「人数は同じ人の重複を除いた数です。」の注記を残す。
9. **ブランド**：サービス名は「Sapporo Bites」（札幌のホテル宿泊者向け飲食店ガイド）。サイトの色は `app/globals.css` の `--color-navy` / `--color-coral` / `--color-gold` / `--color-snow` など。新規営業用の画像ツールのトーンに合わせてよい。

## データの意味（`ReportCardData`）

- `headline`：カードの見出し（「先月11月の掲載結果」など）
- `metrics.siteSessions`：掲載ホテルで Sapporo Bites を開いた宿泊者の数（サイト全体。この店舗だけの数ではない）
- `metrics.highIntent`：Googleマップ・予約ページ・電話のどれかを使った人数（来店につながる行動）。いちばん伝えたい数字。
- `metrics.views`：お店のページを見た人
- `metrics.maps`：Googleマップで道順を調べた人
- `metrics.reservations`：予約ページを開いた人
- `metrics.phone`：電話をかけようとした人
- `metrics.instagram`：Instagramを見た人
- `comparisonLabel`：比較相手（「前月」か「前の期間」）。`changePercent` はそれとの増減率（%）。
- `languages`：ページを見た人の言語の上位3つと割合（%）
- `hotels`：この店舗を載せているホテル
