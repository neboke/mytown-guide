import { useGuide } from '../context'
import type { Spot } from '../data/types'
import { href } from '../lib/router'
import { FavoriteButton } from './FavoriteButton'
import { SpotImage } from './SpotImage'

export function SpotCard({ spot, index }: { spot: Spot; index?: number }) {
  const { data, L } = useGuide()
  const cat = data.site.categories.find((c) => c.id === spot.category)
  return (
    <li className="card">
      <a className="card-link" href={href(`spot/${spot.id}`)}>
        <SpotImage spot={spot} size="thumb" />
        <div className="card-body">
          <span className="chip-label" style={{ borderColor: cat?.color, color: cat?.color }}>
            {index !== undefined && <b className="stop-no">{index + 1}</b>}
            {cat?.icon} {L(cat?.label)}
          </span>
          <h3>{L(spot.name)}</h3>
          <p>{L(spot.summary)}</p>
        </div>
      </a>
      <FavoriteButton id={spot.id} />
    </li>
  )
}
