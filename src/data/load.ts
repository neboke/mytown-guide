import { buildGuideData } from './validate'
import type { DataIssue, GuideData } from './types'

/**
 * public/data/ の3つのファイルを読み込む。
 * データはプログラムに埋め込まず、別のファイルとして読み込む。だから地域データを
 * 差し替えるときに、プログラム（src/）を触らなくて済む。
 * 公開版は PWA としてデータも端末に保存しているので、新しいデータが画面に
 * 出るのは、新しい版を公開したあとに開き直したとき（1〜2回の再読み込み）になる。
 */
export async function loadGuideData(base = './data/'): Promise<{ data?: GuideData; issues: DataIssue[] }> {
  const get = async (name: string, optional = false) => {
    const res = await fetch(base + name, { cache: 'no-cache' })
    if (!res.ok) {
      if (optional) return ''
      throw new Error(`${name} を読み込めませんでした（${res.status}）`)
    }
    return res.text()
  }
  try {
    const [site, spots, courses] = await Promise.all([get('site.json'), get('spots.csv'), get('courses.csv', true)])
    return buildGuideData(site, spots, courses)
  } catch (e) {
    return { issues: [{ level: 'error', file: 'data', message: (e as Error).message }] }
  }
}
