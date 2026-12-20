import { createContext, useContext } from 'react'
import type { GuideData } from './data/types'
import type { Strings } from './i18n/strings'
import { pick } from './lib/localize'
import type { Localized } from './data/types'

export interface GuideContextValue {
  data: GuideData
  lang: string
  setLang: (lang: string) => void
  t: Strings
  /** 言語ごとの文字列から、今の言語のものを選ぶ */
  L: (v: Localized | undefined) => string
  favorites: { ids: string[]; has: (id: string) => boolean; toggle: (id: string) => void }
}

export const GuideContext = createContext<GuideContextValue | null>(null)

export function useGuide(): GuideContextValue {
  const v = useContext(GuideContext)
  if (!v) throw new Error('GuideContext の外で useGuide が呼ばれました')
  return v
}

export function makeL(lang: string, fallback: string) {
  return (v: Localized | undefined) => pick(v, lang, fallback)
}
