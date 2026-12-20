/**
 * CSV を「見出し行 + データ行」のオブジェクト配列に変換する。
 *
 * 表計算ソフト（Excel / Google スプレッドシート / Numbers）で書き出した CSV を
 * そのまま読めることを目標にしている。対応しているのは次のルール（RFC 4180）:
 *   - 区切りはカンマ、行末は \n または \r\n
 *   - 値に カンマ・改行・" を含めるときは "..." で囲む
 *   - "..." の中で " を書くときは "" と2つ重ねる
 *   - 先頭の BOM（Excel が付けることがある目に見えない文字）は無視する
 *
 * ライブラリを使わずに書いているのは、中身を読んで理解できるようにするため。
 * 実務では Papa Parse などの実績あるライブラリを使うのが普通。
 */

export type CsvRow = Record<string, string> & { __line: string }

export class CsvError extends Error {
  constructor(
    message: string,
    public readonly line: number,
  ) {
    super(message)
  }
}

/** CSV の文字列を、行ごと・セルごとの2次元配列に分ける。 */
export function parseCsvRows(text: string): { cells: string[]; line: number }[] {
  const src = text.replace(/^﻿/, '')
  const rows: { cells: string[]; line: number }[] = []
  let cells: string[] = []
  let cell = ''
  let inQuotes = false
  let line = 1
  let rowStartLine = 1

  for (let i = 0; i < src.length; i++) {
    const ch = src[i]

    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        if (ch === '\n') line++
        cell += ch
      }
      continue
    }

    if (ch === '"') {
      if (cell.length > 0) {
        throw new CsvError(`" が値の途中にあります。値全体を "..." で囲んでください`, line)
      }
      inQuotes = true
    } else if (ch === ',') {
      cells.push(cell)
      cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      cells.push(cell)
      rows.push({ cells, line: rowStartLine })
      cells = []
      cell = ''
      line++
      rowStartLine = line
    } else {
      cell += ch
    }
  }

  if (inQuotes) {
    throw new CsvError(`" で始まった値が閉じられていません`, rowStartLine)
  }
  if (cell.length > 0 || cells.length > 0) {
    cells.push(cell)
    rows.push({ cells, line: rowStartLine })
  }

  // 完全な空行（表計算ソフトが末尾に付けがち）は読み飛ばす
  return rows.filter((r) => !(r.cells.length === 1 && r.cells[0].trim() === ''))
}

/** 1行目を見出しとして、各行を { 見出し: 値 } の形にする。 */
export function parseCsv(text: string): { headers: string[]; rows: CsvRow[] } {
  const all = parseCsvRows(text)
  if (all.length === 0) return { headers: [], rows: [] }

  const headers = all[0].cells.map((h) => h.trim())
  const rows = all.slice(1).map(({ cells, line }) => {
    if (cells.length > headers.length) {
      throw new CsvError(
        `値が ${cells.length} 個あり、見出し（${headers.length} 個）より多くなっています。値の中のカンマは "..." で囲んでください`,
        line,
      )
    }
    const row = { __line: String(line) } as CsvRow
    headers.forEach((h, i) => {
      row[h] = (cells[i] ?? '').trim()
    })
    return row
  })
  return { headers, rows }
}

/** オブジェクトの配列を CSV の文字列にする（parseCsv の逆） */
export function toCsv(headers: string[], rows: Record<string, string | undefined>[]): string {
  const esc = (v: string | undefined) => {
    const s = v ?? ''
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [headers.map(esc).join(','), ...rows.map((r) => headers.map((h) => esc(r[h])).join(','))].join('\n') + '\n'
}
