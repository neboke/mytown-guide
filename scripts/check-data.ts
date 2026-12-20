/**
 * 公開する前に、地域データ（public/data/）にまちがいがないか確かめる。
 *
 *   npm run check-data
 *
 * ブラウザと同じ検査（src/data/validate.ts）に加えて、
 * 写真のファイルが public/photos/ に本当にあるかも確かめる。
 * error が1つでもあれば失敗（終了コード 1）にするので、GitHub Actions が公開を止める。
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildGuideData, formatIssue } from '../src/data/validate'
import type { DataIssue } from '../src/data/types'

const dir = process.argv[2] ?? 'public/data'
const read = (name: string, optional = false) => {
  const p = join(dir, name)
  if (!existsSync(p)) {
    if (optional) return ''
    console.error(`✖ ${p} がありません`)
    process.exit(1)
  }
  return readFileSync(p, 'utf8')
}

const { data, issues } = buildGuideData(read('site.json'), read('spots.csv'), read('courses.csv', true))
const extra: DataIssue[] = []
for (const s of data?.spots ?? []) {
  if (s.photo && !/^https?:\/\//.test(s.photo.src) && !existsSync(join(dir, '..', 'photos', s.photo.src))) {
    extra.push({ level: 'error', file: 'spots.csv', message: `${s.id} の写真 photos/${s.photo.src} が見つかりません` })
  }
}
const all = [...issues, ...extra]
const errors = all.filter((i) => i.level === 'error')
const warnings = all.filter((i) => i.level === 'warning')

for (const i of errors) console.log(`✖ ${formatIssue(i)}`)
for (const i of warnings) console.log(`△ ${formatIssue(i)}`)

if (errors.length > 0) {
  console.log(`\nまちがい ${errors.length} 件、注意 ${warnings.length} 件。✖ を直してください。`)
  process.exit(1)
}
console.log(
  `✔ OK: スポット ${data!.spots.length} 件、コース ${data!.courses.length} 件` +
    (warnings.length ? `（注意 ${warnings.length} 件）` : ''),
)
