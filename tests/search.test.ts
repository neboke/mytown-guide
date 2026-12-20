import { describe, expect, it } from 'vitest'
import { filterSpots, normalize } from '../src/lib/search'
import type { Spot } from '../src/data/types'

const spot = (id: string, category: string, ja: string, en: string): Spot => ({
  id, category, lat: 0, lng: 0, name: { ja, en }, summary: {}, description: {}, address: {}, hours: {},
})
const spots = [spot('a', 'art', '金沢21世紀美術館', '21st Century Museum'), spot('b', 'history', '武家屋敷', 'Samurai House')]

describe('normalize', () => {
  it('カタカナ・全角英数・大文字をそろえる', () => {
    expect(normalize('ミュージアムＡＢＣ')).toBe('みゅーじあむabc')
  })
})

describe('filterSpots', () => {
  it('日本語でも英語でも見つかる', () => {
    expect(filterSpots(spots, '美術館', null).map((s) => s.id)).toEqual(['a'])
    expect(filterSpots(spots, 'samurai', null).map((s) => s.id)).toEqual(['b'])
  })
  it('全角数字でも見つかる', () => {
    expect(filterSpots(spots, '２１', null).map((s) => s.id)).toEqual(['a'])
  })
  it('スペース区切りはすべて含むものだけ', () => {
    expect(filterSpots(spots, 'museum 21st', null)).toHaveLength(1)
    expect(filterSpots(spots, 'museum samurai', null)).toHaveLength(0)
  })
  it('カテゴリーで絞り込む', () => {
    expect(filterSpots(spots, '', 'history').map((s) => s.id)).toEqual(['b'])
  })
})

describe('読み（name_kana）での検索 — docs/bugs.md #4', () => {
  it('ひらがなで、漢字の名前のスポットが見つかる', () => {
    const s = { ...spot('k', 'literature', '泉鏡花記念館', 'Izumi Kyoka Kinenkan Museum'), kana: 'イズミキョウカキネンカン' }
    expect(filterSpots([s], 'きょうか', null).map((x) => x.id)).toEqual(['k'])
  })
})
