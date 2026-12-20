import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { buildGuideData } from '../src/data/validate'

const site = JSON.stringify({
  title: { ja: 'テスト町', en: 'Test Town' },
  description: { ja: '説明', en: 'desc' },
  languages: ['ja', 'en'],
  defaultLanguage: 'ja',
  map: { center: [35, 139], zoom: 14, tiles: 'osm' },
  categories: [{ id: 'nature', label: { ja: '自然', en: 'Nature' }, color: '#2f855a' }],
})
const header = 'id,category,lat,lng,name_ja,name_en,photo,photo_alt_ja,photo_credit,photo_license'
const ok = `${header}\nhill,nature,35.1,139.1,丘,Hill,,,,\nport,nature,35.2,139.2,港,Port,,,,\n`

const messages = (spots: string, courses = '', s = site) =>
  buildGuideData(s, spots, courses).issues.map((i) => `${i.level}:${i.line ?? ''}:${i.message}`)

describe('buildGuideData', () => {
  it('正しいデータはエラーなしで読める', () => {
    const r = buildGuideData(site, ok, 'id,title_ja,spots\nwalk,散歩,hill > port\n')
    expect(r.issues).toEqual([])
    expect(r.data?.spots).toHaveLength(2)
    expect(r.data?.courses[0].spotIds).toEqual(['hill', 'port'])
  })

  it('同梱のサンプルデータにエラーがない', () => {
    const r = buildGuideData(
      readFileSync('public/data/site.json', 'utf8'),
      readFileSync('public/data/spots.csv', 'utf8'),
      readFileSync('public/data/courses.csv', 'utf8'),
    )
    expect(r.issues.filter((i) => i.level === 'error')).toEqual([])
  })

  it('JSON の書きまちがいを日本語で知らせる', () => {
    const r = buildGuideData('{ "title": "x", }', ok, '')
    expect(r.data).toBeUndefined()
    expect(r.issues[0].message).toMatch(/JSON の書き方/)
  })

  it('緯度・経度が数字でない行を、行番号つきでエラーにする', () => {
    expect(messages(`${header}\nhill,nature,abc,139.1,丘,Hill,,,,\n`)).toContainEqual(expect.stringMatching(/^error:2:lat \/ lng/))
  })

  it('緯度と経度を逆に書いたら warning で気づかせる', () => {
    expect(messages(`${header}\nhill,nature,139.1,35.1,丘,Hill,,,,\n`).join()).toMatch(/緯度・経度/)
  })

  it('site.json に無いカテゴリーはエラー', () => {
    expect(messages(`${header}\nhill,food,35.1,139.1,丘,Hill,,,,\n`).join()).toMatch(/category "food"/)
  })

  it('ID の重複はエラー', () => {
    expect(messages(`${header}\nhill,nature,35.1,139.1,丘,Hill,,,,\nhill,nature,35.2,139.2,港,Port,,,,\n`).join()).toMatch(/重複/)
  })

  it('英語名が空なら warning（表示は日本語で代わりにする）', () => {
    const r = buildGuideData(site, `${header}\nhill,nature,35.1,139.1,丘,,,,,\n`, '')
    expect(r.data).toBeDefined()
    expect(r.issues).toContainEqual(expect.objectContaining({ level: 'warning', line: 2 }))
  })

  it('写真があるのに著作者やライセンスが空ならエラー', () => {
    const m = messages(`${header}\nhill,nature,35.1,139.1,丘,Hill,hill.jpg,丘の写真,,\n`).join()
    expect(m).toMatch(/photo_credit/)
    expect(m).toMatch(/photo_license/)
  })

  it('コースに存在しないスポットがあればエラー', () => {
    expect(messages(ok, 'id,title_ja,spots\nwalk,散歩,hill > castle\n').join()).toMatch(/"castle" が spots.csv にありません/)
  })
})
