import { useGuide } from '../context'

export function FavoriteButton({ id }: { id: string }) {
  const { favorites, t } = useGuide()
  const on = favorites.has(id)
  return (
    <button
      type="button"
      className={`fav ${on ? 'on' : ''}`}
      aria-pressed={on}
      aria-label={on ? t.removeFavorite : t.addFavorite}
      title={on ? t.removeFavorite : t.addFavorite}
      onClick={() => favorites.toggle(id)}
    >
      {on ? '★' : '☆'}
    </button>
  )
}
