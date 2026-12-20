import { useMemo } from 'react'
import { useGuide } from '../context'
import { filterSpots } from '../lib/search'
import { href } from '../lib/router'
import { MapView } from './MapView'
import { SpotCard } from './SpotCard'
import { SpotImage } from './SpotImage'
import { FavoriteButton } from './FavoriteButton'

export interface Filter {
  query: string
  category: string | null
}

/** キーワード欄とカテゴリーのボタン。一覧と地図で共通 */
export function FilterBar({ filter, onChange, count }: { filter: Filter; onChange: (f: Filter) => void; count: number }) {
  const { data, t, L } = useGuide()
  return (
    <div className="filter">
      <label className="search">
        <span className="visually-hidden">{t.searchLabel}</span>
        <input
          type="search"
          value={filter.query}
          placeholder={t.searchPlaceholder}
          onChange={(e) => onChange({ ...filter, query: e.target.value })}
        />
      </label>
      <div className="chips" role="group" aria-label={t.categoryFilter}>
        <button type="button" aria-pressed={filter.category === null} onClick={() => onChange({ ...filter, category: null })}>
          {t.allCategories}
        </button>
        {data.site.categories.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={filter.category === c.id}
            style={{ '--chip': c.color } as React.CSSProperties}
            onClick={() => onChange({ ...filter, category: filter.category === c.id ? null : c.id })}
          >
            {c.icon} {L(c.label)}
          </button>
        ))}
      </div>
      <p className="count" aria-live="polite">{t.resultCount(count)}</p>
    </div>
  )
}

export function ListPage({ filter, onFilter }: { filter: Filter; onFilter: (f: Filter) => void }) {
  const { data, t } = useGuide()
  const spots = useMemo(() => filterSpots(data.spots, filter.query, filter.category), [data, filter])
  return (
    <div className="split">
      <section className="split-list">
        <FilterBar filter={filter} onChange={onFilter} count={spots.length} />
        {spots.length === 0 ? (
          <p className="empty">{t.noResults}</p>
        ) : (
          <ul className="cards">
            {spots.map((s) => (
              <SpotCard key={s.id} spot={s} />
            ))}
          </ul>
        )}
      </section>
      <section className="split-map desktop-only">
        <MapView spots={spots} />
      </section>
    </div>
  )
}

export function MapPage({ filter, onFilter, spotId }: { filter: Filter; onFilter: (f: Filter) => void; spotId?: string }) {
  const { data } = useGuide()
  const spots = useMemo(() => filterSpots(data.spots, filter.query, filter.category), [data, filter])
  return (
    <div className="map-page">
      <FilterBar filter={filter} onChange={onFilter} count={spots.length} />
      <MapView spots={spots} focusId={spotId} className="map-full" />
    </div>
  )
}

export function SpotPage({ id }: { id: string }) {
  const { data, t, L, lang } = useGuide()
  const spot = data.spots.find((s) => s.id === id)
  if (!spot) return <NotFound />
  const cat = data.site.categories.find((c) => c.id === spot.category)
  const courses = data.courses.filter((c) => c.spotIds.includes(spot.id))
  const mapsUrl = `https://www.openstreetmap.org/?mlat=${spot.lat}&mlon=${spot.lng}#map=17/${spot.lat}/${spot.lng}`

  return (
    <article className="detail">
      <a className="back" href="#/" onClick={(e) => { if (history.length > 1) { e.preventDefault(); history.back() } }}>
        ← {t.back}
      </a>
      <SpotImage spot={spot} size="large" />
      {spot.photo && (
        <p className="photo-credit">
          {t.photoCredit}: {spot.photo.credit} /{' '}
          {spot.photo.licenseUrl ? <a href={spot.photo.licenseUrl}>{spot.photo.license}</a> : spot.photo.license}
        </p>
      )}
      <div className="detail-head">
        <span className="chip-label" style={{ borderColor: cat?.color, color: cat?.color }}>
          {cat?.icon} {L(cat?.label)}
        </span>
        <h2>{L(spot.name)}</h2>
        <FavoriteButton id={spot.id} />
      </div>
      {/* 英語のページで英語の説明が無いときは、日本語の説明を出していることを示す */}
      {lang !== data.site.defaultLanguage && !spot.description[lang] && spot.description[data.site.defaultLanguage] && (
        <p className="fallback-note" lang={data.site.defaultLanguage}>
          {lang === 'en' ? '(No English description yet. Showing the original text.)' : ''}
        </p>
      )}
      <p className="description" lang={spot.description[lang] ? lang : data.site.defaultLanguage}>
        {L(spot.description) || L(spot.summary)}
      </p>

      <dl className="facts">
        {L(spot.address) && (<><dt>{t.address}</dt><dd>{L(spot.address)}</dd></>)}
        {L(spot.hours) && (<><dt>{t.hours}</dt><dd>{L(spot.hours)}</dd></>)}
        {spot.url && (<><dt>{t.website}</dt><dd><a href={spot.url} target="_blank" rel="noopener noreferrer">{spot.url}</a></dd></>)}
        {spot.source && (<><dt>{t.source}</dt><dd>{spot.source}</dd></>)}
      </dl>

      <p className={`verify ${spot.verifiedOn ? 'ok' : 'todo'}`}>
        {spot.verifiedOn ? t.verifiedOn(spot.verifiedOn) : t.notVerified}
      </p>

      <div className="actions">
        <a className="button" href={href(`map/${spot.id}`)}>{t.showOnMap}</a>
        <a className="button secondary" href={mapsUrl} target="_blank" rel="noopener noreferrer">{t.openInMapApp}</a>
      </div>

      {courses.length > 0 && (
        <section>
          <h3>{t.tabCourses}</h3>
          <ul className="plain">
            {courses.map((c) => (
              <li key={c.id}><a href={href(`course/${c.id}`)}>{L(c.title)}</a></li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

export function CoursesPage() {
  const { data, t, L } = useGuide()
  if (data.courses.length === 0) return <p className="empty">{t.coursesEmpty}</p>
  return (
    <ul className="courses">
      {data.courses.map((c) => (
        <li key={c.id}>
          <a href={href(`course/${c.id}`)} className="course-link">
            <h3>{L(c.title)}</h3>
            <p>{L(c.description)}</p>
            <p className="meta">
              {t.courseStops(c.spotIds.length)}
              {c.durationMin ? ` ・ ${t.courseDuration(c.durationMin)}` : ''}
            </p>
          </a>
        </li>
      ))}
    </ul>
  )
}

export function CoursePage({ id }: { id: string }) {
  const { data, t, L } = useGuide()
  const course = data.courses.find((c) => c.id === id)
  const spots = useMemo(
    () => (course ? course.spotIds.map((sid) => data.spots.find((s) => s.id === sid)!).filter(Boolean) : []),
    [course, data],
  )
  if (!course) return <NotFound />
  return (
    <article className="detail">
      <a className="back" href={href('courses')}>← {t.tabCourses}</a>
      <h2>{L(course.title)}</h2>
      <p>{L(course.description)}</p>
      <p className="meta">
        {t.courseStops(spots.length)}
        {course.durationMin ? ` ・ ${t.courseDuration(course.durationMin)}` : ''}
      </p>
      <MapView spots={spots} connect className="map-course" />
      <ol className="cards">
        {spots.map((s, i) => (
          <SpotCard key={s.id} spot={s} index={i} />
        ))}
      </ol>
    </article>
  )
}

export function FavoritesPage() {
  const { data, favorites, t } = useGuide()
  const spots = data.spots.filter((s) => favorites.has(s.id))
  return (
    <section>
      <p className="note">{t.favoritesNote}</p>
      {spots.length === 0 ? (
        <p className="empty">{t.favoritesEmpty}</p>
      ) : (
        <ul className="cards">
          {spots.map((s) => (
            <SpotCard key={s.id} spot={s} />
          ))}
        </ul>
      )}
    </section>
  )
}

export function AboutPage() {
  const { data, t, L } = useGuide()
  const { site } = data
  return (
    <article className="detail about">
      <h2>{L(site.title)}</h2>
      <p>{L(site.description)}</p>
      {site.about && <p>{L(site.about)}</p>}
      {site.credits && site.credits.length > 0 && (
        <section>
          <h3>{t.credits}</h3>
          <ul className="plain">
            {site.credits.map((c, i) => (
              <li key={i}>{c.url ? <a href={c.url} target="_blank" rel="noopener noreferrer">{L(c.label)}</a> : L(c.label)}</li>
            ))}
          </ul>
          <p className="note">{t.mapAttributionNote}</p>
        </section>
      )}
      <section>
        <p className="note">{t.privacy}</p>
        <p className="note">
          {t.aboutApp}{' '}
          <a href="https://github.com/neboke/mytown-guide" target="_blank" rel="noopener noreferrer">
            github.com/neboke/mytown-guide
          </a>
        </p>
      </section>
    </article>
  )
}

export function NotFound() {
  const { t } = useGuide()
  return (
    <p className="empty">
      {t.notFound} <a href="#/">{t.toTop}</a>
    </p>
  )
}
