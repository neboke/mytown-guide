# MyTown Guide

**自分の町の観光情報を、データを差し替えるだけで世界に発信できる、多言語の観光ガイド。**
サーバー・データベース・アカウント登録・費用・広告なしで、GitHub Pages に無料で公開できます。

中高生が、生成AIを手段にして地域の課題や魅力を「人が使える形」にして届けるための教材として作っています。
完成品だけでなく、企画・設計・実際に使ったプロンプト・バグ修正の記録まで、すべてこのリポジトリに入っています。

![スマートフォンでの表示](docs/images/v0.1-list-mobile.png)

> 同梱のサンプルは、金沢市が公開しているオープンデータ「観光施設一覧」から作った見本です。
> 施設の情報は現地で確認していません。

## できること

- 観光スポットの一覧・詳細・地図（OpenStreetMap / 国土地理院）
- カテゴリーでの絞り込み、キーワード検索（日本語・英語・ひらがな）
- 日本語・英語の切り替え（言語は増やせます）
- 観光コース（順路を地図に表示）
- 写真の掲載（著作者とライセンスの表示つき）
- お気に入り（端末の中にだけ保存）
- スマートフォン対応、PWA（ホーム画面に追加・オフラインで閲覧）
- データの間違いを「spots.csv 5行目: …」のように日本語で知らせる

## 自分の町のガイドを作る

| やりたいこと | 読むもの |
|---|---|
| データを差し替えて公開したい（プログラムは書かない） | [docs/data-guide.md](docs/data-guide.md) → [docs/deploy.md](docs/deploy.md) |
| パソコンで動かして改造したい | [docs/deploy.md](docs/deploy.md) の B → [docs/architecture.md](docs/architecture.md) |
| 課題に挑戦したい | [docs/challenges.md](docs/challenges.md) |
| 授業・探究で使いたい（先生向け） | [docs/teachers.md](docs/teachers.md) |
| AI に手伝ってもらいたい | [prompts/for-readers.md](prompts/for-readers.md) |

```bash
npm install
npm run dev          # 開発用サーバー
npm run check-data   # 地域データの検査
npm test             # テスト
npm run build        # 公開用ファイルを dist/ に作る
```

## 開発の記録

| 文書 | 内容 |
|---|---|
| [docs/requirements.md](docs/requirements.md) | 企画書・要件定義書 |
| [docs/architecture.md](docs/architecture.md) | 設計、技術選定の理由、地図・データの利用条件 |
| [docs/screens.md](docs/screens.md) | 画面設計と画面写真 |
| [docs/process/devlog.md](docs/process/devlog.md) | 開発記録（うまくいかなかったことも含む） |
| [docs/bugs.md](docs/bugs.md) | 実際に起きたバグと直し方 |
| [docs/testing.md](docs/testing.md) | テストのしかた |
| [docs/interview-guide.md](docs/interview-guide.md) | 使う人に聞く（聞き取りの進め方） |
| [docs/operations-plan.md](docs/operations-plan.md) | 改善計画・継続運営計画のひな形 |
| [docs/research/terms-2026-12.md](docs/research/terms-2026-12.md) | 生成AI・GitHub の年齢条件と利用条件の調査 |
| [prompts/](prompts/) | 開発に使ったプロンプト |

このアプリは AI コーディングエージェントが書き、テストと実際の画面での操作による確認もエージェントが行いました。著者（人間）が要件を決め、公開前にレビューします。誰が何をしたかは [docs/process/devlog.md](docs/process/devlog.md) に記録しています。

## バージョン

連載記事の各回に対応する時点に、Git のタグを付けます。

| タグ | 対応する記事 | 内容 |
|---|---|---|
| `v0.1.0` | 第1回〜第5回（2026-12-25〜29） | 初期版（このリポジトリの最初の公開版） |

## プライバシー

このアプリには広告・アクセス解析・Cookie を入れていません。お気に入りと言語の選択は、閲覧者の端末の中にだけ保存されます。
ただし、ページの配信元（GitHub Pages など）と地図タイルの配信元は、仕組み上、閲覧した人の IP アドレスなどを受け取ります。

## ライセンス

- アプリのソースコード: [MIT License](LICENSE)
- サンプルデータ（`public/data/spots.csv`、`samples/kanazawa/`）: 金沢市「観光施設一覧」（[石川県オープンデータカタログ](https://ckan.opendata.pref.ishikawa.lg.jp/dataset/172014-tourism)、CC BY）を加工して作成。ライセンスは元データに従います
- サンプルのコース（`public/data/courses.csv`）: CC0 1.0
- 地図: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors ／ [地理院タイル](https://maps.gsi.go.jp/development/ichiran.html)
- 地図ライブラリ: [Leaflet](https://leafletjs.com)（BSD-2-Clause）

自分の町のデータに差し替えたあとのデータと写真の権利は、作った人にあります。
