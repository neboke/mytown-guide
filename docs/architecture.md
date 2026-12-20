# アーキテクチャ設計書（v0.1）

## 1. 全体像

```
 ┌─────────────── GitHub リポジトリ ───────────────┐
 │  public/data/site.json    町の名前・地図・カテゴリー │  ← 中高生が書き換えるのはここだけ
 │  public/data/spots.csv    スポット（表計算ソフトで編集） │
 │  public/data/courses.csv  観光コース                │
 │  public/photos/           写真                     │
 │  src/                     プログラム本体（React）   │  ← 改造したい人だけ
 └──────────────────────┬───────────────────────────┘
                        │ push すると GitHub Actions が
                        │ ① データ検査 ② テスト ③ ビルド
                        ▼
              GitHub Pages（静的ファイルの配信）
                        │
        ┌───────────────┼────────────────┐
        ▼               ▼                ▼
   閲覧者のブラウザ   地図タイル配信元     （それ以外の通信はしない）
   ・お気に入りは      OpenStreetMap
     localStorage     または 国土地理院
   ・PWA でオフライン
```

- **サーバー・データベース・アカウント登録なし。** 動いているのは閲覧者のブラウザの中だけ。
- **データとプログラムを分けた。** 町を差し替える人は `public/data/` だけを触ればよい。
- **公開前にデータを機械で検査する。** 書きまちがいは、公開前に GitHub Actions が止める。万一すり抜けても、画面に「何行目の何がまちがいか」を出す（真っ白な画面にしない）。

## 2. 技術選定

| 要素 | 採用 | 理由 | 検討した代わり |
|---|---|---|---|
| 画面 | React 19 + TypeScript | 情報が多く、AI に聞いたときの答えの質が安定している。型があると、AI が書いたコードのまちがいをコンパイル時に見つけやすい | 素の HTML/JS（入門には軽いが、機能が増えると保守しにくい）、Svelte |
| ビルド | Vite | 設定が少なく速い。`base: './'` でリポジトリ名に依存しない | Next.js（静的書き出しは可能だが、この規模には過剰） |
| 地図 | **Leaflet を直接使う** | BSD-2-Clause。軽く、資料が多い | react-leaflet（**Hippocratic License 2.1 で OSI 承認ライセンスではない**ため、MIT の OSS の依存に入れるのを避けた）、MapLibre GL（ベクタータイルで高機能だが、配信元の選定が難しくなる） |
| 地図タイル | OpenStreetMap 標準タイル（既定）／国土地理院 標準地図（切り替え可） | どちらも無料で、申請なしに使える（出典表示が条件） | 商用のタイル配信（API キーと請求先が必要になり、中高生には向かない） |
| PWA | vite-plugin-pwa（MIT） | 設定だけでオフライン対応になる | 自分で Service Worker を書く（上級課題） |
| データ | CSV（スポット・コース）＋ JSON（町の設定） | スポットは表計算ソフトで編集したい。設定は入れ子になるので JSON | すべて JSON（表計算ソフトで扱えない）、Google スプレッドシートの公開 URL（外部サービスへの依存が増える） |
| CSV の読み込み | **自作**（`src/lib/csv.ts`、約100行） | 中身を読んで理解できるようにするため。テスト付き | Papa Parse（実務ではこちらが普通） |
| 画面の切り替え | **自作のハッシュルーター**（`src/lib/router.ts`） | `#/spot/xxx` 形式なら GitHub Pages で再読み込みしても 404 にならない | React Router（機能は多いが、この規模では不要） |
| テスト | Vitest | Vite と設定を共有できる | Jest |
| 配信 | GitHub Pages ＋ GitHub Actions | 無料。13歳から GitHub アカウントを作れる | Cloudflare Pages / Netlify（どちらも可。docs/deploy.md に注記） |

### 技術要件どおりでない点・注意点

- **React は入門者にとって重い。** プログラムを書かない人はデータだけを触ればよいように分けたが、改造したい人には JSX・フック・ビルドの理解が必要になる。初級の改造課題は CSS とデータだけで完結するようにした（[challenges.md](challenges.md)）。
- **OpenStreetMap の標準タイルは、アクセスの多いサイト向けではない。** 方針に反する使い方は予告なく遮断されることがある。利用者が増えたら国土地理院タイルか、別の配信元へ切り替える（`site.json` の `map.tiles` で変えられる）。
- **地理院タイルの英語版は最大ズーム11** で、町の案内には粗すぎる。英語ページでも地図のラベルは日本語のままになる。

## 3. 地図・データ・写真の利用条件（2026-12-20 確認）

| 対象 | 条件 | このアプリでの対応 |
|---|---|---|
| OpenStreetMap 標準タイル | 「© OpenStreetMap contributors」を /copyright へのリンク付きで、**地図上の見える位置に**出す。正しい Referer を送る。**オフライン用の一括取得・先読みは禁止** | 地図の右下に常に表示（折りたたまない）。PWA のキャッシュ対象から地図タイルを外した（`vite.config.ts`） |
| 地理院タイル | 出典（「地理院タイル」等）をタイル一覧ページへのリンク付きで表示。リアルタイムに読み込む使い方なら申請不要 | `map.tiles: "gsi"` を選ぶと出典が自動で入る。「サイトの主な内容が地図」の場合は申請が要る可能性がある（測量法・承認の要否は国土地理院の手続ナビで確認すること） |
| Leaflet | BSD-2-Clause | 地図の右下に「Leaflet」を表示 |
| サンプルデータ | 金沢市「観光施設一覧」（石川県オープンデータカタログ）。カタログ上の表示は「Creative Commons Attribution」で、**版の記載はない** | 出典と「加工して作成」を「このガイド」画面と各スポットに表示 |
| 写真 | 写真ごとに著作者とライセンスが違う | `spots.csv` の `photo_credit` と `photo_license` を必須にした（空ならデータ検査で止める） |

根拠: OSM <https://operations.osmfoundation.org/policies/tiles/>、<https://www.openstreetmap.org/copyright>／地理院 <https://maps.gsi.go.jp/development/ichiran.html>、<https://www.gsi.go.jp/LAW/2930-qa.html>／Leaflet <https://github.com/Leaflet/Leaflet/blob/main/LICENSE>

## 4. プライバシーの扱い

「トラッキングなし」とだけ書くのは不正確なので、次のように書き分けている。

- アプリには広告・アクセス解析・Cookie を入れていない。
- お気に入りと言語の選択は、閲覧者の端末の `localStorage` にだけ保存する。保存場所の名前に URL のパスを入れて、同じ `github.io` の下にある別の町のガイドと混ざらないようにした。
- **ただし配信元は IP アドレスを受け取る。** GitHub Pages は、セキュリティのために閲覧者の IP アドレスを記録すると明記している（<https://docs.github.com/en/pages/getting-started-with-github-pages/about-github-pages>）。地図タイルの配信元にも、IP アドレスと Referer が送られる。

アクセス解析を足したい場合の考え方は、連載の第4回と [challenges.md](challenges.md) の上級課題で扱う。

## 5. ディレクトリ構成

```
public/data/        地域データ（差し替える場所）
public/photos/      写真
samples/kanazawa/   サンプルの元データ（オープンデータの CSV）と対応表
templates/blank/    自分の町を始めるための空のひな形
scripts/            データ検査・オープンデータの変換
src/data/           データの型と検査（ブラウザと scripts の両方で使う）
src/lib/            CSV・検索・お気に入り・ルーター・地図タイル
src/components/     画面の部品
src/i18n/           ボタンなどの決まり文句の翻訳
tests/              テスト
docs/               設計書・手順書・記録
prompts/            開発に使ったプロンプトと、読者が試せるプロンプト
```

## 6. 多言語化の仕組み

- 地域の文章は CSV の列名で言語を分ける（`name_ja`, `name_en`, `name_ko` …）。`site.json` の `languages` に言語を足すと、その列が読まれる。
- 空の欄は既定の言語で代わりに表示し、データ検査で「△ 英語の名前が空です」と注意を出す。
- ボタンなどの決まり文句は `src/i18n/strings.ts`。辞書にない言語は英語で表示する。
- 表示中の言語に合わせて `<html lang>` を切り替える（読み上げソフトが正しい発音を選べるように）。
