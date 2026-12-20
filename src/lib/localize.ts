import type { Localized } from '../data/types'

/**
 * 言語ごとの文字列から、表示する1つを選ぶ。
 * 選んだ言語が空なら、既定の言語 → 最初に見つかった言語の順で代わりを出す。
 */
export function pick(value: Localized | undefined, lang: string, fallback: string): string {
  if (!value) return ''
  return value[lang] || value[fallback] || Object.values(value).find(Boolean) || ''
}
