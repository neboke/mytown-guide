import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useGuide } from '../context'
import type { Spot } from '../data/types'
import { resolveTiles } from '../lib/tiles'
import { href } from '../lib/router'

interface Props {
  spots: Spot[]
  /** このスポットを中心に表示し、吹き出しを開く */
  focusId?: string
  /** コースのように、スポットを順に線で結ぶ */
  connect?: boolean
  className?: string
}

/**
 * Leaflet の地図を React の中に置く部品。
 * Leaflet は React 用に作られていないので、
 *   - 地図本体は最初に1回だけ作る（useEffect の [] ）
 *   - ピンはスポットや言語が変わるたびに描き直す
 * という分け方をしている。
 */
export function MapView({ spots, focusId, connect, className }: Props) {
  const { data, L: loc, lang } = useGuide()
  const el = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layer = useRef<L.LayerGroup | null>(null)

  // 地図本体
  useEffect(() => {
    if (!el.current) return
    const tiles = resolveTiles(data.site.map.tiles)
    const m = L.map(el.current, { zoomControl: true }).setView(data.site.map.center, data.site.map.zoom)
    L.tileLayer(tiles.url, { attribution: tiles.attribution, maxZoom: tiles.maxZoom ?? 18 }).addTo(m)
    m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>')
    layer.current = L.layerGroup().addTo(m)
    map.current = m
    // Leaflet は作ったときの枠の大きさを覚えている。画面の向きや幅が変わって枠が
    // 広がると、地図の一部が灰色のままになる。枠の大きさが変わるたびに測り直させる。
    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(el.current)
    return () => {
      ro.disconnect()
      m.remove()
      map.current = null
    }
  }, [data])

  // ピンと線
  useEffect(() => {
    const m = map.current
    const g = layer.current
    if (!m || !g) return
    g.clearLayers()
    const catColor = new Map(data.site.categories.map((c) => [c.id, c.color]))
    let focusMarker: L.Marker | undefined

    spots.forEach((s, i) => {
      const name = loc(s.name)
      const icon = L.divIcon({
        className: 'pin',
        html: `<span style="background:${catColor.get(s.category) ?? '#555'}">${connect ? i + 1 : ''}</span>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -12],
      })
      const marker = L.marker([s.lat, s.lng], { icon, title: name, alt: name, keyboard: true })
      const popup = document.createElement('div')
      const strong = document.createElement('strong')
      strong.textContent = name // 文字列として入れる（データに HTML が混ざっても実行されない）
      const p = document.createElement('p')
      p.textContent = loc(s.summary)
      const a = document.createElement('a')
      a.href = href(`spot/${s.id}`)
      a.textContent = lang === 'ja' ? '詳しく見る' : 'Details'
      popup.append(strong, p, a)
      marker.bindPopup(popup)
      marker.addTo(g)
      if (s.id === focusId) focusMarker = marker
    })

    if (connect && spots.length > 1) {
      L.polyline(
        spots.map((s) => [s.lat, s.lng] as [number, number]),
        { color: '#1a365d', weight: 3, dashArray: '6 6', opacity: 0.8 },
      ).addTo(g)
    }

    if (focusMarker) {
      m.setView(focusMarker.getLatLng(), Math.max(m.getZoom(), 16))
      focusMarker.openPopup()
    } else if (spots.length > 0) {
      m.fitBounds(L.latLngBounds(spots.map((s) => [s.lat, s.lng])), { padding: [32, 32], maxZoom: 16 })
    }
  }, [spots, focusId, connect, data, loc, lang])

  return <div ref={el} className={`map ${className ?? ''}`} role="region" aria-label={lang === 'ja' ? '地図' : 'Map'} />
}
