import { describe, expect, it } from 'vitest'
import { CsvError, parseCsv, toCsv } from '../src/lib/csv'

describe('parseCsv', () => {
  it('見出し行をキーにして読む', () => {
    const { headers, rows } = parseCsv('id,name\na,港\nb,丘\n')
    expect(headers).toEqual(['id', 'name'])
    expect(rows.map((r) => r.name)).toEqual(['港', '丘'])
  })

  it('"..." の中のカンマ・改行・"" を正しく読む', () => {
    const { rows } = parseCsv('id,text\na,"1,200点の""名品""\n2行目"\n')
    expect(rows[0].text).toBe('1,200点の"名品"\n2行目')
  })

  it('Excel が付ける BOM と CRLF の改行を受け付ける', () => {
    const { headers, rows } = parseCsv('﻿id,name\r\na,港\r\n')
    expect(headers[0]).toBe('id')
    expect(rows[0].name).toBe('港')
  })

  it('末尾の空行は無視する', () => {
    expect(parseCsv('id\na\n\n\n').rows).toHaveLength(1)
  })

  it('行番号を覚えておく（改行を含むセルの次の行もずれない）', () => {
    const { rows } = parseCsv('id,text\na,"x\ny"\nb,z\n')
    expect(rows.map((r) => r.__line)).toEqual(['2', '4'])
  })

  it('閉じていない " は、始まった行の番号つきでエラーにする', () => {
    expect(() => parseCsv('id,text\na,"open\n')).toThrow(CsvError)
    try { parseCsv('id,text\na,"open\n') } catch (e) { expect((e as CsvError).line).toBe(2) }
  })

  it('見出しより値が多い行はエラーにする（カンマの囲み忘れ）', () => {
    expect(() => parseCsv('id,name\na,1,200点\n')).toThrow(/見出し/)
  })

  it('toCsv で書いたものを parseCsv で読むと元に戻る', () => {
    const rows = [{ id: 'a', text: 'カンマ,と"引用符"と\n改行' }]
    expect(parseCsv(toCsv(['id', 'text'], rows)).rows[0].text).toBe(rows[0].text)
  })
})
