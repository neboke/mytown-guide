import { useEffect, useState } from 'react'

/**
 * URL の # 以降で画面を切り替える、小さなルーター。
 *   #/            → 一覧
 *   #/map         → 地図（#/map/harbor-park ならそのスポットを中心に）
 *   #/spot/<id>   → スポットの詳細
 *   #/courses     → コース一覧
 *   #/course/<id> → コースの詳細
 *   #/favorites   → お気に入り
 *   #/about       → このガイドについて
 *
 * # を使うと、GitHub Pages のような「ファイルを置くだけ」のサーバーでも、
 * ページを再読み込みしたときに 404 にならない。
 */
export type Route =
  | { name: 'list' }
  | { name: 'map'; spotId?: string }
  | { name: 'spot'; id: string }
  | { name: 'courses' }
  | { name: 'course'; id: string }
  | { name: 'favorites' }
  | { name: 'about' }
  | { name: 'notFound' }

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const [head, arg] = parts
  switch (head) {
    case undefined:
      return { name: 'list' }
    case 'map':
      return { name: 'map', spotId: arg }
    case 'spot':
      return arg ? { name: 'spot', id: arg } : { name: 'notFound' }
    case 'courses':
      return { name: 'courses' }
    case 'course':
      return arg ? { name: 'course', id: arg } : { name: 'notFound' }
    case 'favorites':
      return { name: 'favorites' }
    case 'about':
      return { name: 'about' }
    default:
      return { name: 'notFound' }
  }
}

export function href(path: string) {
  return `#/${path}`
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash))
      // 本文の欄（main）だけがスクロールするので、そこを先頭に戻す
      document.getElementById('main')?.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
