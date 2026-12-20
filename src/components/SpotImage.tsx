import { useGuide } from '../context'
import type { Spot } from '../data/types'

/** 写真があれば写真を、なければカテゴリーの色と絵文字で代わりの絵を出す */
export function SpotImage({ spot, size }: { spot: Spot; size: 'thumb' | 'large' }) {
  const { data, L } = useGuide()
  const cat = data.site.categories.find((c) => c.id === spot.category)
  if (spot.photo) {
    const src = /^https?:\/\//.test(spot.photo.src) ? spot.photo.src : `./photos/${spot.photo.src}`
    return <img className={`spot-img ${size}`} src={src} alt={L(spot.photo.alt)} loading="lazy" />
  }
  return (
    <div className={`spot-img placeholder ${size}`} style={{ background: cat?.color }} aria-hidden="true">
      <span>{cat?.icon ?? '📍'}</span>
    </div>
  )
}
