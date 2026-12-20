/**
 * アプリが扱うデータの「形」。
 * public/data/ の site.json・spots.csv・courses.csv を読み込むと、この形になる。
 */

/** 言語コード（ja, en, ko, zh-Hans など）。site.json の languages に並べたものが使える。 */
export type Lang = string

/** 言語ごとの文字列。例: { ja: "港の見える丘", en: "Harbor View Hill" } */
export type Localized = Record<Lang, string>

export interface Category {
  id: string
  label: Localized
  /** 地図のピンや絞り込みボタンの色（#rrggbb） */
  color: string
  /** 一覧に添える絵文字（任意） */
  icon?: string
}

export interface TileLayerConfig {
  url: string
  /** 地図の右下に出す出典表示。地図の利用条件で必須。HTML で書ける */
  attribution: string
  maxZoom?: number
}

export interface SiteConfig {
  title: Localized
  subtitle?: Localized
  description: Localized
  languages: Lang[]
  defaultLanguage: Lang
  map: {
    center: [number, number]
    zoom: number
    /** "osm"（OpenStreetMap）/ "gsi"（国土地理院 標準地図）/ 自分で指定 */
    tiles: 'osm' | 'gsi' | TileLayerConfig
  }
  categories: Category[]
  /** 画面上部に出すお知らせ（「架空の町のサンプルです」など）。任意 */
  notice?: Localized
  /** 「このガイドについて」に出す文章。任意 */
  about?: Localized
  /** データ・写真の出典など。任意 */
  credits?: { label: Localized; url?: string }[]
}

export interface Photo {
  /** public/photos/ からの相対パス、または https:// で始まる URL */
  src: string
  /** 目の見えない人の読み上げ用の説明 */
  alt: Localized
  /** 撮影者・著作者（例: "撮影: 山田"、"Wikimedia Commons / Taro"） */
  credit: string
  /** ライセンス（例: "CC BY 4.0"、"本人撮影・掲載許可あり"） */
  license: string
  licenseUrl?: string
}

export interface Spot {
  id: string
  category: string
  lat: number
  lng: number
  name: Localized
  /** 名前の読み（カタカナ・ひらがな）。検索に使う。任意 */
  kana?: string
  summary: Localized
  description: Localized
  address: Localized
  hours: Localized
  photo?: Photo
  url?: string
  /** 現地や公式情報で確認した日（YYYY-MM-DD）。空なら「未確認」と表示する */
  verifiedOn?: string
  /** 情報の出典 */
  source?: string
}

export interface Course {
  id: string
  title: Localized
  description: Localized
  /** 所要時間（分）の目安 */
  durationMin?: number
  /** 回る順のスポット ID */
  spotIds: string[]
}

export interface GuideData {
  site: SiteConfig
  spots: Spot[]
  courses: Course[]
}

/** データのまちがい。file と line で場所を示す */
export interface DataIssue {
  level: 'error' | 'warning'
  file: string
  line?: number
  message: string
}
