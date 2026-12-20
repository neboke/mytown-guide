import { useCallback, useEffect, useState } from 'react'

/**
 * お気に入りを、この端末のブラウザ（localStorage）にだけ保存する。
 * サーバーに送らないので、アカウント登録もいらず、個人情報も集めない。
 * 町ごとに保存場所を分けるため、キーにサイト名を入れる。
 */
export function storageKey(siteId: string) {
  return `mytown-guide:favorites:${siteId}`
}

export function loadFavorites(siteId: string): string[] {
  try {
    const raw = localStorage.getItem(storageKey(siteId))
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : []
  } catch {
    // プライベートブラウズなどで保存できない環境では、お気に入りなしとして動かす
    return []
  }
}

export function saveFavorites(siteId: string, ids: string[]) {
  try {
    localStorage.setItem(storageKey(siteId), JSON.stringify(ids))
  } catch {
    /* 保存できなくても画面は動かし続ける */
  }
}

export function useFavorites(siteId: string) {
  const [ids, setIds] = useState<string[]>(() => loadFavorites(siteId))

  useEffect(() => saveFavorites(siteId, ids), [siteId, ids])

  const toggle = useCallback((id: string) => {
    setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]))
  }, [])

  return { ids, has: (id: string) => ids.includes(id), toggle }
}
