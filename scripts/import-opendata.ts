/**
 * 自治体標準オープンデータセット「観光施設一覧」の CSV を、
 * このアプリの spots.csv に変換する。
 *
 *   npx tsx scripts/import-opendata.ts <元のCSV> <対応表CSV> <出力先 spots.csv>
 *
 * 対応表（mapping.csv）には、元データの ID ごとに
 *   id（このアプリで使う英字の ID）と category（site.json のカテゴリー）を書く。
 * どの施設をどのカテゴリーに入れるかは人が決めることなので、自動では決めない。
 *
 * 変換で手を入れるのは次の3点だけ。文章の中身（誤字を含む）は直さない。
 *   - 英語の文章の連続した空白を1つにまとめる
 *   - 説明の最初の1文を「概要」として切り出す
 *   - 開館時間と休館日を1つの欄にまとめる
 */
import { readFileSync, writeFileSync } from 'node:fs'

/**
 * 自治体の CSV は Shift_JIS のことが多い。まず UTF-8 として読み、
 * 文字化けする（UTF-8 として正しくない）なら Shift_JIS として読み直す。
 */
export function decodeCsv(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('shift_jis').decode(bytes)
  }
}
import { parseCsv, toCsv } from '../src/lib/csv'

export const SPOT_COLUMNS = [
  'id', 'category', 'lat', 'lng',
  'name_ja', 'name_en', 'name_kana', 'summary_ja', 'summary_en', 'description_ja', 'description_en',
  'address_ja', 'address_en', 'hours_ja', 'hours_en',
  'photo', 'photo_alt_ja', 'photo_alt_en', 'photo_credit', 'photo_license', 'photo_license_url',
  'url', 'verified_on', 'source',
]

const squash = (s: string) => s.replace(/\s+/g, ' ').trim()

/** 最初の「。」または英語の ". " までを1文とみなす */
export function firstSentence(text: string): string {
  const t = squash(text)
  const ja = t.indexOf('。')
  if (ja >= 0) return t.slice(0, ja + 1)
  const m = t.match(/^(.+?[.!?])(\s|$)/)
  return m ? m[1] : t
}

export function convert(sourceText: string, mappingText: string, sourceLabel: string) {
  const src = parseCsv(sourceText).rows
  const mapping = new Map(parseCsv(mappingText).rows.map((r) => [r.source_id, r]))
  const out: Record<string, string>[] = []
  const skipped: string[] = []

  for (const r of src) {
    const m = mapping.get(r['ID'])
    if (!m) {
      skipped.push(`${r['ID']} ${r['名称']}`)
      continue
    }
    const time = r['開始時間'] && r['終了時間'] ? `${r['開始時間']}〜${r['終了時間']}` : ''
    out.push({
      id: m.id,
      category: m.category,
      lat: r['緯度'],
      lng: r['経度'],
      name_ja: r['名称'],
      name_en: squash(r['名称_英語'] ?? ''),
      name_kana: r['名称_カナ'] ?? '',
      summary_ja: firstSentence(r['説明'] ?? ''),
      summary_en: firstSentence(r['説明_英語'] ?? ''),
      description_ja: squash(r['説明'] ?? ''),
      description_en: squash(r['説明_英語'] ?? ''),
      address_ja: r['所在地_連結表記'],
      address_en: '',
      hours_ja: [time, r['利用可能日時特記事項']].filter(Boolean).join(' / '),
      hours_en: '',
      url: r['URL'],
      verified_on: '',
      source: sourceLabel,
    })
  }
  return { csv: toCsv(SPOT_COLUMNS, out), count: out.length, skipped }
}

// コマンドとして実行されたときだけ動く（テストから import したときは動かない）
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop()!)) {
  const [source, mapping, dest] = process.argv.slice(2)
  if (!source || !mapping || !dest) {
    console.error('使い方: npx tsx scripts/import-opendata.ts <元のCSV> <対応表CSV> <出力先>')
    process.exit(1)
  }
  const label = process.env.SOURCE_LABEL ?? 'オープンデータ'
  const { csv, count, skipped } = convert(decodeCsv(readFileSync(source)), decodeCsv(readFileSync(mapping)), label)
  writeFileSync(dest, csv)
  console.log(`${count} 件を ${dest} に書き出しました`)
  if (skipped.length) console.log(`対応表に無いため飛ばしたもの:\n  ${skipped.join('\n  ')}`)
}
