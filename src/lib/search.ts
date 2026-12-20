import type { Spot } from '../data/types'

/**
 * 検索用に文字をそろえる。
 * 全角英数→半角、カタカナ→ひらがな、大文字→小文字 にして、
 * 「ミナト」と「みなと」、「ＡＢＣ」と「abc」を同じものとして探せるようにする。
 */
export function normalize(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
}

/** 名前の読みと、すべての言語の名前・概要・説明・住所を対象に、スペース区切りの全キーワードを含むものを返す */
export function filterSpots(spots: Spot[], query: string, category: string | null): Spot[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  return spots.filter((s) => {
    if (category && s.category !== category) return false
    if (words.length === 0) return true
    const haystack = normalize(
      [s.kana ?? '', ...[s.name, s.summary, s.description, s.address].flatMap((v) => Object.values(v))].join(' '),
    )
    return words.every((w) => haystack.includes(w))
  })
}
