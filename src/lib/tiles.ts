import type { SiteConfig, TileLayerConfig } from '../data/types'

/**
 * 地図の画像（タイル）の取得先。どちらも無料で、申請なしに使えるが、
 * 出典の表示が条件になっている。表示を消したり隠したりしないこと。
 *
 * - OpenStreetMap: https://operations.osmfoundation.org/policies/tiles/
 *   アクセスが多いサイト向けではない。利用者が増えたら別の配信元に切り替える。
 * - 国土地理院（地理院タイル）: https://maps.gsi.go.jp/development/ichiran.html
 *   ラベルは日本語のみ。日本国内の町なら細かい地図が出る。
 */
export const TILE_PRESETS: Record<'osm' | 'gsi', TileLayerConfig> = {
  osm: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  },
  gsi: {
    url: 'https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png',
    attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html">地理院タイル</a>',
    maxZoom: 18,
  },
}

export function resolveTiles(tiles: SiteConfig['map']['tiles']): TileLayerConfig {
  return typeof tiles === 'string' ? TILE_PRESETS[tiles] : tiles
}
