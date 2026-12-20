// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { parseHash } from '../src/lib/router'
import { firstSentence } from '../scripts/import-opendata'
import { pick } from '../src/lib/localize'
import { loadFavorites, saveFavorites } from '../src/lib/favorites'

describe('parseHash', () => {
  it.each([
    ['', { name: 'list' }],
    ['#/', { name: 'list' }],
    ['#/spot/kanazawa21', { name: 'spot', id: 'kanazawa21' }],
    ['#/map/kanazawa21', { name: 'map', spotId: 'kanazawa21' }],
    ['#/course/yuwaku', { name: 'course', id: 'yuwaku' }],
    ['#/spot', { name: 'notFound' }],
    ['#/nowhere', { name: 'notFound' }],
  ])('%s', (hash, expected) => {
    expect(parseHash(hash)).toEqual(expected)
  })
})

describe('pick', () => {
  it('選んだ言語が空なら既定の言語にする', () => {
    expect(pick({ ja: '港' }, 'en', 'ja')).toBe('港')
    expect(pick({ ja: '港', en: 'Port' }, 'en', 'ja')).toBe('Port')
  })
})

describe('firstSentence', () => {
  it('日本語は最初の「。」まで、英語は最初の文末まで', () => {
    expect(firstSentence('一文目です。二文目です。')).toBe('一文目です。')
    expect(firstSentence('First  one. Second.')).toBe('First one.')
  })
})

describe('favorites', () => {
  it('保存して読み戻せる。壊れた値は空として扱う', () => {
    saveFavorites('/a/', ['x', 'y'])
    expect(loadFavorites('/a/')).toEqual(['x', 'y'])
    expect(loadFavorites('/b/')).toEqual([])
    localStorage.setItem('mytown-guide:favorites:/c/', '{broken')
    expect(loadFavorites('/c/')).toEqual([])
  })
})

describe('decodeCsv', () => {
  it('UTF-8 と Shift_JIS の両方を読める', async () => {
    const { decodeCsv } = await import('../scripts/import-opendata')
    expect(decodeCsv(new TextEncoder().encode('名称,緯度'))).toBe('名称,緯度')
    // 「名称」を Shift_JIS で表したバイト列
    expect(decodeCsv(new Uint8Array([0x96, 0xbc, 0x8f, 0xcc]))).toBe('名称')
  })
})
