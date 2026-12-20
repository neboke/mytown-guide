import { useEffect, useMemo, useState } from 'react'
import { GuideContext, makeL, type GuideContextValue } from './context'
import { loadGuideData } from './data/load'
import type { DataIssue, GuideData } from './data/types'
import { formatIssue } from './data/validate'
import { getStrings, LANGUAGE_NAMES } from './i18n/strings'
import { useFavorites } from './lib/favorites'
import { href, useRoute, type Route } from './lib/router'
import {
  AboutPage, CoursePage, CoursesPage, FavoritesPage, ListPage, MapPage, NotFound, SpotPage, type Filter,
} from './components/pages'

// 同じ github.io の下にある別の町のガイドと混ざらないよう、URL のパスごとに分ける
const LANG_KEY = `mytown-guide:lang:${window.location.pathname}`

/** 最初に表示する言語: 前回選んだ言語 → ブラウザの言語 → 既定の言語 */
export function initialLang(languages: string[], fallback: string): string {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved && languages.includes(saved)) return saved
  } catch { /* 保存できない環境 */ }
  for (const l of navigator.languages ?? [navigator.language]) {
    const hit = languages.find((x) => x === l || x === l.split('-')[0])
    if (hit) return hit
  }
  return fallback
}

export default function App() {
  const [state, setState] = useState<{ data?: GuideData; issues: DataIssue[]; loading: boolean }>({
    issues: [],
    loading: true,
  })
  useEffect(() => {
    loadGuideData().then((r) => setState({ ...r, loading: false }))
  }, [])

  if (state.loading) return <p className="loading">読み込み中… / Loading…</p>
  if (!state.data) return <DataErrors issues={state.issues} />
  return <Guide data={state.data} />
}

function DataErrors({ issues }: { issues: DataIssue[] }) {
  const t = getStrings('ja')
  return (
    <main className="data-errors" role="alert">
      <h1>{t.dataErrorTitle}</h1>
      <p>{t.dataErrorHelp}</p>
      <ul>
        {issues.filter((i) => i.level === 'error').map((i, n) => (
          <li key={n}>{formatIssue(i)}</li>
        ))}
      </ul>
    </main>
  )
}

function Guide({ data }: { data: GuideData }) {
  const { site } = data
  const [lang, setLangState] = useState(() => initialLang(site.languages, site.defaultLanguage))
  const route = useRoute()
  const [filter, setFilter] = useState<Filter>({ query: '', category: null })
  // 同じ github.io の下に複数の町のガイドがあっても混ざらないよう、URL のパスで保存場所を分ける
  const favorites = useFavorites(window.location.pathname)

  const setLang = (l: string) => {
    setLangState(l)
    try { localStorage.setItem(LANG_KEY, l) } catch { /* 無視 */ }
  }

  const value: GuideContextValue = useMemo(
    () => ({ data, lang, setLang, t: getStrings(lang), L: makeL(lang, site.defaultLanguage), favorites }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, lang, favorites.ids],
  )
  const { t, L } = value

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = L(site.title)
  }, [lang, L, site.title])

  return (
    <GuideContext.Provider value={value}>
      <div className="app">
      <a className="skip" href="#main">{lang === 'ja' ? '本文へ移動' : 'Skip to content'}</a>
      <header className="top">
        <a href="#/" className="brand">
          <h1>{L(site.title)}</h1>
          {site.subtitle && <span>{L(site.subtitle)}</span>}
        </a>
        {site.languages.length > 1 && (
          <div className="lang" role="group" aria-label={t.language}>
            {site.languages.map((l) => (
              <button key={l} type="button" lang={l} aria-pressed={l === lang} onClick={() => setLang(l)}>
                {LANGUAGE_NAMES[l] ?? l}
              </button>
            ))}
          </div>
        )}
      </header>
      {site.notice && <p className="notice">{L(site.notice)}</p>}
      <main id="main" tabIndex={-1}>
        <Page route={route} filter={filter} onFilter={setFilter} />
      </main>
      <nav className="tabs" aria-label="menu">
        <Tab to="" icon="☰" label={t.tabList} active={route.name === 'list' || route.name === 'spot'} />
        <Tab to="map" icon="🗺" label={t.tabMap} active={route.name === 'map'} />
        <Tab to="courses" icon="🚶" label={t.tabCourses} active={route.name === 'courses' || route.name === 'course'} />
        <Tab to="favorites" icon="★" label={t.tabFavorites} active={route.name === 'favorites'} badge={favorites.ids.length} />
        <Tab to="about" icon="ⓘ" label={t.tabAbout} active={route.name === 'about'} />
      </nav>
      </div>
    </GuideContext.Provider>
  )
}

function Tab({ to, icon, label, active, badge }: { to: string; icon: string; label: string; active: boolean; badge?: number }) {
  return (
    <a href={href(to)} aria-current={active ? 'page' : undefined} className={active ? 'active' : ''}>
      <span aria-hidden="true">{icon}</span>
      <span>{label}</span>
      {badge ? <span className="badge" aria-label={`(${badge})`}>{badge}</span> : null}
    </a>
  )
}

function Page({ route, filter, onFilter }: { route: Route; filter: Filter; onFilter: (f: Filter) => void }) {
  switch (route.name) {
    case 'list': return <ListPage filter={filter} onFilter={onFilter} />
    case 'map': return <MapPage filter={filter} onFilter={onFilter} spotId={route.spotId} />
    case 'spot': return <SpotPage id={route.id} />
    case 'courses': return <CoursesPage />
    case 'course': return <CoursePage id={route.id} />
    case 'favorites': return <FavoritesPage />
    case 'about': return <AboutPage />
    default: return <NotFound />
  }
}
