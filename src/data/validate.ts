/**
 * 地域データ（site.json / spots.csv / courses.csv）を読み取り、まちがいを見つける。
 *
 * ブラウザ（src/data/load.ts）と、公開前のチェック（scripts/check-data.ts）の
 * 両方から同じ関数を使う。だから「手元のチェックは通ったのに画面では壊れる」が起きない。
 *
 * まちがいは2種類:
 *   error   … このままでは正しく表示できない（必ず直す）
 *   warning … 表示はできるが、直したほうがよい（英語が空、写真の説明がない など）
 */
import { CsvError, parseCsv, type CsvRow } from '../lib/csv'
import type { Course, DataIssue, GuideData, Lang, Localized, Photo, SiteConfig, Spot } from './types'

const SITE = 'site.json'
const SPOTS = 'spots.csv'
const COURSES = 'courses.csv'

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/
const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

type Issues = DataIssue[]

function err(issues: Issues, file: string, message: string, line?: number) {
  issues.push({ level: 'error', file, line, message })
}
function warn(issues: Issues, file: string, message: string, line?: number) {
  issues.push({ level: 'warning', file, line, message })
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/** { ja: "...", en: "..." } の形かを確かめ、足りない言語を warning にする */
function readLocalized(
  v: unknown,
  where: string,
  langs: Lang[],
  issues: Issues,
  required: boolean,
): Localized | undefined {
  if (v === undefined) {
    if (required) err(issues, SITE, `${where} がありません`)
    return undefined
  }
  if (typeof v === 'string') {
    // 1言語だけのサイトなら文字列でも受け付ける
    return Object.fromEntries(langs.map((l) => [l, v]))
  }
  if (!isObject(v)) {
    err(issues, SITE, `${where} は { "ja": "...", "en": "..." } の形で書いてください`)
    return undefined
  }
  const out: Localized = {}
  for (const l of langs) {
    const s = v[l]
    if (typeof s === 'string' && s.trim() !== '') out[l] = s
    else warn(issues, SITE, `${where} の "${l}" が空です`)
  }
  return out
}

export function validateSite(raw: unknown, issues: Issues): SiteConfig | undefined {
  if (!isObject(raw)) {
    err(issues, SITE, 'site.json の中身が { ... } で囲まれていません')
    return undefined
  }

  const languages = raw.languages
  if (
    !Array.isArray(languages) ||
    languages.length === 0 ||
    !languages.every((l) => typeof l === 'string' && l.trim() !== '')
  ) {
    err(issues, SITE, 'languages に使う言語を ["ja", "en"] のように並べてください')
    return undefined
  }
  const langs = languages as string[]
  const defaultLanguage =
    typeof raw.defaultLanguage === 'string' ? raw.defaultLanguage : langs[0]
  if (!langs.includes(defaultLanguage)) {
    err(issues, SITE, `defaultLanguage "${defaultLanguage}" が languages に入っていません`)
  }

  const title = readLocalized(raw.title, 'title', langs, issues, true)
  const description = readLocalized(raw.description, 'description', langs, issues, true) ?? {}

  // 地図
  let map: SiteConfig['map'] | undefined
  if (!isObject(raw.map)) {
    err(issues, SITE, 'map（地図の中心とズーム）がありません')
  } else {
    const c = raw.map.center
    const zoom = raw.map.zoom
    if (!Array.isArray(c) || c.length !== 2 || !c.every((n) => typeof n === 'number')) {
      err(issues, SITE, 'map.center は [緯度, 経度] の形で数字を書いてください（例: [35.68, 139.76]）')
    } else if (!isLatLng(c[0], c[1])) {
      err(issues, SITE, `map.center [${c[0]}, ${c[1]}] が緯度・経度の範囲外です`)
    } else if (typeof zoom !== 'number' || zoom < 1 || zoom > 19) {
      err(issues, SITE, 'map.zoom は 1〜19 の数字で書いてください（町全体なら 14 前後）')
    } else {
      const tiles = raw.map.tiles ?? 'osm'
      if (
        tiles !== 'osm' &&
        tiles !== 'gsi' &&
        !(isObject(tiles) && typeof tiles.url === 'string' && typeof tiles.attribution === 'string')
      ) {
        err(issues, SITE, 'map.tiles は "osm"・"gsi"、または { "url": ..., "attribution": ... } で書いてください')
      } else {
        map = { center: [c[0], c[1]], zoom, tiles: tiles as SiteConfig['map']['tiles'] }
      }
    }
  }

  // カテゴリー
  const categories: SiteConfig['categories'] = []
  if (!Array.isArray(raw.categories) || raw.categories.length === 0) {
    err(issues, SITE, 'categories（スポットの種類）を1つ以上書いてください')
  } else {
    const seen = new Set<string>()
    raw.categories.forEach((c, i) => {
      const where = `categories の ${i + 1} 番目`
      if (!isObject(c) || typeof c.id !== 'string' || !ID_PATTERN.test(c.id)) {
        err(issues, SITE, `${where}: id は半角の英小文字・数字・ハイフンで書いてください（例: "nature"）`)
        return
      }
      if (seen.has(c.id)) err(issues, SITE, `${where}: id "${c.id}" が重複しています`)
      seen.add(c.id)
      const color = typeof c.color === 'string' ? c.color : '#555555'
      if (!COLOR_PATTERN.test(color)) {
        err(issues, SITE, `${where}: color は "#2f855a" のような6桁の色コードで書いてください`)
      }
      const label = readLocalized(c.label, `${where}（${c.id}）の label`, langs, issues, true) ?? {}
      categories.push({ id: c.id, label, color, icon: typeof c.icon === 'string' ? c.icon : undefined })
    })
  }

  const notice = readLocalized(raw.notice, 'notice', langs, issues, false)
  const about = readLocalized(raw.about, 'about', langs, issues, false)
  const subtitle = readLocalized(raw.subtitle, 'subtitle', langs, issues, false)

  const credits: NonNullable<SiteConfig['credits']> = []
  if (Array.isArray(raw.credits)) {
    raw.credits.forEach((c, i) => {
      if (!isObject(c)) return
      const label = readLocalized(c.label, `credits の ${i + 1} 番目の label`, langs, issues, true)
      if (label) credits.push({ label, url: typeof c.url === 'string' ? c.url : undefined })
    })
  }

  if (!title || !map) return undefined
  return {
    title,
    subtitle,
    description,
    languages: langs,
    defaultLanguage,
    map,
    categories,
    notice,
    about,
    credits,
  }
}

function isLatLng(lat: number, lng: number) {
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
}

/** 列 name_ja, name_en ... を { ja, en } にまとめる */
function localizedFromRow(row: CsvRow, field: string, langs: Lang[]): Localized {
  const out: Localized = {}
  for (const l of langs) {
    const v = row[`${field}_${l}`]
    if (v) out[l] = v
  }
  return out
}

function readCsv(text: string, file: string, issues: Issues) {
  try {
    return parseCsv(text)
  } catch (e) {
    if (e instanceof CsvError) err(issues, file, e.message, e.line)
    else err(issues, file, String(e))
    return undefined
  }
}

function requireColumns(headers: string[], cols: string[], file: string, issues: Issues) {
  const missing = cols.filter((c) => !headers.includes(c))
  if (missing.length > 0) {
    err(issues, file, `1行目（見出し）に次の列がありません: ${missing.join(', ')}`, 1)
    return false
  }
  return true
}

export function validateSpots(text: string, site: SiteConfig, issues: Issues): Spot[] {
  const parsed = readCsv(text, SPOTS, issues)
  if (!parsed) return []
  const { headers, rows } = parsed
  const def = site.defaultLanguage
  if (!requireColumns(headers, ['id', 'category', 'lat', 'lng', `name_${def}`], SPOTS, issues)) {
    return []
  }

  const categoryIds = new Set(site.categories.map((c) => c.id))
  const seen = new Set<string>()
  const spots: Spot[] = []

  for (const row of rows) {
    const line = Number(row.__line)
    const before = issues.filter((i) => i.level === 'error').length
    const e = (m: string) => err(issues, SPOTS, m, line)
    const w = (m: string) => warn(issues, SPOTS, m, line)

    const id = row.id
    if (!ID_PATTERN.test(id)) e(`id "${id}" は半角の英小文字・数字・ハイフンで書いてください（例: harbor-park）`)
    else if (seen.has(id)) e(`id "${id}" が他の行と重複しています`)
    seen.add(id)

    if (!categoryIds.has(row.category)) {
      e(`category "${row.category}" が site.json の categories にありません（使えるのは: ${[...categoryIds].join(', ')}）`)
    }

    const lat = Number(row.lat)
    const lng = Number(row.lng)
    if (row.lat === '' || row.lng === '' || !isLatLng(lat, lng)) {
      e(`lat / lng（緯度・経度）が数字になっていません: "${row.lat}", "${row.lng}"`)
    } else if (Math.abs(lat) > 46 || Math.abs(lat) < 20 || lng < 122 || lng > 154) {
      // 日本の範囲外。海外の町なら問題ないので warning にとどめる
      w(`緯度・経度 (${lat}, ${lng}) が日本の外です。緯度と経度を逆に書いていませんか？`)
    }

    const name = localizedFromRow(row, 'name', site.languages)
    if (!name[def]) e(`name_${def}（名前）が空です`)
    for (const l of site.languages) {
      if (l !== def && !name[l]) w(`name_${l}（${l} の名前）が空です。その言語では ${def} の名前を表示します`)
    }

    let photo: Photo | undefined
    if (row.photo) {
      const alt = localizedFromRow(row, 'photo_alt', site.languages)
      if (!alt[def]) w(`写真の説明 photo_alt_${def} が空です。画面を読み上げて使う人のために書いてください`)
      if (!row.photo_credit) e('写真 photo があるのに、撮影者・著作者 photo_credit が空です')
      if (!row.photo_license) e('写真 photo があるのに、ライセンス photo_license が空です（自分で撮ったなら「撮影者が掲載を許可」など）')
      photo = {
        src: row.photo,
        alt,
        credit: row.photo_credit,
        license: row.photo_license,
        licenseUrl: row.photo_license_url || undefined,
      }
    }

    if (row.url && !/^https?:\/\//.test(row.url)) e(`url "${row.url}" は http:// か https:// で始めてください`)
    if (row.verified_on && !DATE_PATTERN.test(row.verified_on)) {
      e(`verified_on "${row.verified_on}" は 2026-04-01 のように書いてください`)
    }

    const hasNewErrors = issues.filter((i) => i.level === 'error').length > before
    if (hasNewErrors) continue

    spots.push({
      id,
      category: row.category,
      lat,
      lng,
      name,
      kana: row.name_kana || undefined,
      summary: localizedFromRow(row, 'summary', site.languages),
      description: localizedFromRow(row, 'description', site.languages),
      address: localizedFromRow(row, 'address', site.languages),
      hours: localizedFromRow(row, 'hours', site.languages),
      photo,
      url: row.url || undefined,
      verifiedOn: row.verified_on || undefined,
      source: row.source || undefined,
    })
  }

  if (rows.length === 0) warn(issues, SPOTS, 'スポットが1件もありません')
  return spots
}

export function validateCourses(text: string, site: SiteConfig, spotIds: Set<string>, issues: Issues): Course[] {
  const parsed = readCsv(text, COURSES, issues)
  if (!parsed) return []
  const { headers, rows } = parsed
  if (rows.length === 0) return []
  const def = site.defaultLanguage
  if (!requireColumns(headers, ['id', `title_${def}`, 'spots'], COURSES, issues)) return []

  const seen = new Set<string>()
  const courses: Course[] = []
  for (const row of rows) {
    const line = Number(row.__line)
    const before = issues.filter((i) => i.level === 'error').length
    const e = (m: string) => err(issues, COURSES, m, line)

    if (!ID_PATTERN.test(row.id)) e(`id "${row.id}" は半角の英小文字・数字・ハイフンで書いてください`)
    else if (seen.has(row.id)) e(`id "${row.id}" が他の行と重複しています`)
    seen.add(row.id)

    const title = localizedFromRow(row, 'title', site.languages)
    if (!title[def]) e(`title_${def}（コース名）が空です`)

    // 回る順は「>」でつなぐ（例: station > harbor-park > museum）
    const ids = row.spots
      .split('>')
      .map((s) => s.trim())
      .filter(Boolean)
    if (ids.length < 2) e('spots には2か所以上を「>」でつないで書いてください（例: station > harbor-park）')
    for (const sid of ids) {
      if (!spotIds.has(sid)) e(`spots の "${sid}" が spots.csv にありません（その行にまちがいがあって読み込めなかった場合も、ここに出ます）`)
    }

    let durationMin: number | undefined
    if (row.duration_min) {
      durationMin = Number(row.duration_min)
      if (!Number.isFinite(durationMin) || durationMin <= 0) e('duration_min（所要時間・分）は数字で書いてください')
    }

    if (issues.filter((i) => i.level === 'error').length > before) continue
    courses.push({
      id: row.id,
      title,
      description: localizedFromRow(row, 'description', site.languages),
      durationMin,
      spotIds: ids,
    })
  }
  return courses
}

/** 3つのファイルの中身をまとめて検査し、アプリで使う形にする */
export function buildGuideData(
  siteText: string,
  spotsText: string,
  coursesText: string,
): { data?: GuideData; issues: DataIssue[] } {
  const issues: DataIssue[] = []
  let raw: unknown
  try {
    raw = JSON.parse(siteText)
  } catch (e) {
    err(issues, SITE, `JSON の書き方にまちがいがあります（カンマの付けすぎ・付け忘れ、" の閉じ忘れなど）: ${(e as Error).message}`)
    return { issues }
  }
  const site = validateSite(raw, issues)
  if (!site) return { issues }
  const spots = validateSpots(spotsText, site, issues)
  const courses = validateCourses(coursesText, site, new Set(spots.map((s) => s.id)), issues)
  const ok = !issues.some((i) => i.level === 'error')
  return { data: ok ? { site, spots, courses } : undefined, issues }
}

/** 「spots.csv 5行目: ...」の形にする */
export function formatIssue(i: DataIssue): string {
  const where = i.line ? `${i.file} ${i.line}行目` : i.file
  return `${where}: ${i.message}`
}
