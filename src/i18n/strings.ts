/**
 * 画面の決まり文句（ボタンの名前など）の翻訳。
 * 地域ごとの文章（スポット名など）は public/data/ に書くので、ここには入れない。
 *
 * 新しい言語を足すときは、ja をまるごとコピーして訳し、下の STRINGS に加える。
 * ここに無い言語は英語（en）で表示される。
 */
const ja = {
  tabList: '一覧',
  tabMap: '地図',
  tabCourses: 'コース',
  tabFavorites: 'お気に入り',
  tabAbout: 'このガイド',
  searchLabel: 'キーワードで探す',
  searchPlaceholder: '名前や説明から探す',
  allCategories: 'すべて',
  categoryFilter: 'カテゴリーで絞り込む',
  resultCount: (n: number) => `${n}件`,
  noResults: '条件に合うスポットがありません。キーワードやカテゴリーを変えてみてください。',
  addFavorite: 'お気に入りに追加',
  removeFavorite: 'お気に入りから外す',
  favoritesEmpty: 'まだお気に入りはありません。スポットの ☆ を押すと、この端末に保存されます。',
  favoritesNote: 'お気に入りはこの端末のブラウザの中だけに保存され、どこにも送信されません。',
  back: '戻る',
  address: '住所',
  hours: '営業時間など',
  website: '公式サイト',
  photoCredit: '写真',
  verifiedOn: (d: string) => `${d} に確認した情報です`,
  notVerified: 'この情報はまだ現地や公式情報で確認されていません。',
  source: '出典',
  showOnMap: '地図で見る',
  openInMapApp: '地図アプリで開く',
  courseStops: (n: number) => `${n}か所`,
  courseDuration: (m: number) => (m >= 60 ? `約${Math.floor(m / 60)}時間${m % 60 ? `${m % 60}分` : ''}` : `約${m}分`),
  coursesEmpty: 'コースはまだ登録されていません。',
  language: '言語',
  notFound: 'ページが見つかりません。',
  toTop: 'トップへ',
  loading: '読み込み中…',
  dataErrorTitle: '地域データにまちがいがあります',
  dataErrorHelp: '次の行を直してから、もう一度読み込んでください。手元では npm run check-data でも確かめられます。',
  credits: 'クレジット',
  mapAttributionNote: '地図データの出典は地図の右下に表示しています。',
  offlineReady: 'オフラインでも開けるようになりました',
  aboutApp: 'このアプリは MyTown Guide（MIT ライセンスのオープンソース）で作られています。',
  privacy:
    'このアプリには広告・アクセス解析・Cookie を入れていません。お気に入りは端末の中にだけ保存されます。ただし、ページの配信元（GitHub Pages など）と地図の配信元は、仕組み上、閲覧した人の IP アドレスなどを受け取ります。',
}

export type Strings = typeof ja

const en: Strings = {
  tabList: 'Spots',
  tabMap: 'Map',
  tabCourses: 'Routes',
  tabFavorites: 'Saved',
  tabAbout: 'About',
  searchLabel: 'Search by keyword',
  searchPlaceholder: 'Search names and descriptions',
  allCategories: 'All',
  categoryFilter: 'Filter by category',
  resultCount: (n) => `${n} ${n === 1 ? 'spot' : 'spots'}`,
  noResults: 'No spots match. Try a different keyword or category.',
  addFavorite: 'Save',
  removeFavorite: 'Remove from saved',
  favoritesEmpty: 'Nothing saved yet. Tap ☆ on a spot to keep it on this device.',
  favoritesNote: 'Saved spots stay in this browser on this device and are never sent anywhere.',
  back: 'Back',
  address: 'Address',
  hours: 'Hours',
  website: 'Official website',
  photoCredit: 'Photo',
  verifiedOn: (d) => `Information checked on ${d}`,
  notVerified: 'This information has not yet been checked on site or against official sources.',
  source: 'Source',
  showOnMap: 'Show on map',
  openInMapApp: 'Open in maps app',
  courseStops: (n) => `${n} stops`,
  courseDuration: (m) => (m >= 60 ? `About ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `About ${m} min`),
  coursesEmpty: 'No routes yet.',
  language: 'Language',
  notFound: 'Page not found.',
  toTop: 'Home',
  loading: 'Loading…',
  dataErrorTitle: 'There is a problem in the guide data',
  dataErrorHelp: 'Fix the lines below and reload. You can also run npm run check-data locally.',
  credits: 'Credits',
  mapAttributionNote: 'Map data sources are shown in the bottom-right corner of the map.',
  offlineReady: 'Ready to work offline',
  aboutApp: 'Built with MyTown Guide, open-source software under the MIT License.',
  privacy:
    'This app contains no ads, analytics or cookies, and saved spots stay on your device. Note that the web host (such as GitHub Pages) and the map tile servers receive your IP address as part of normal operation.',
}

const STRINGS: Record<string, Strings> = { ja, en }

export function getStrings(lang: string): Strings {
  return STRINGS[lang] ?? STRINGS[lang.split('-')[0]] ?? en
}

/** 言語の切り替えボタンに出す名前 */
export const LANGUAGE_NAMES: Record<string, string> = {
  ja: '日本語',
  en: 'English',
  ko: '한국어',
  'zh-Hans': '简体中文',
  'zh-Hant': '繁體中文',
  es: 'Español',
  fr: 'Français',
}
