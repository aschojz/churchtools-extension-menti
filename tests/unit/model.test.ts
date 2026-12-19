import { describe, expect, it } from 'vitest'
import {
  aggregate,
  approved,
  encode,
  issue,
  newQuestion,
  restoreRecords,
  saveRecord,
  uid,
  type Round,
  type Stored,
  type RecordData,
} from '../../src/model'

const round = uid()
const vote = (answer: (string | number)[]) => ({ submission: uid(), round, answer })
describe('Auswertung', () => {
  it('zählt nur gültige, eindeutige Abgaben der aktiven Runde', () => {
    const first = vote([1])
    const raw = [
      null,
      '',
      {},
      first,
      { ...first, answer: [0] },
      vote([2]),
      vote([0, 1]),
      vote([0.5]),
      { ...vote([0]), round: uid() },
      vote([1]),
    ]
    expect(aggregate(round, newQuestion('single'), raw)).toEqual({ count: 2, counts: [0, 2], words: [] })
  })
  it('zählt jede gewählte Option einmal pro Mehrfachauswahl', () => {
    const q = { ...newQuestion('multi'), options: ['A', 'B', 'C'] }
    expect(aggregate(round, q, [[0], [0, 2], [1, 1], [0, 1, 2], [], ['1']].map(vote))).toMatchObject({
      count: 2,
      counts: [2, 0, 1],
    })
  })
  it('ordnet die Grenzen der Skala den richtigen Balken zu', () => {
    expect(
      aggregate(
        round,
        newQuestion('scale'),
        [0, 1, 2, 5, 6].map((n) => vote([n])),
      ),
    ).toMatchObject({ count: 3, counts: [1, 1, 0, 0, 1] })
  })
  it('zählt einzelne Wortmeldungen, aber keine wiederholten Übertragungen oder Sammelabgaben', () => {
    const first = vote(['Freude'])
    const result = aggregate(round, newQuestion('cloud'), [
      first,
      first,
      vote(['Freude']),
      vote(['Musik']),
      vote(['A', 'B']),
    ])
    expect(result.count).toBe(3)
    expect(result.words).toEqual([
      ['Freude', 2],
      ['Musik', 1],
    ])
  })
  it('zeigt neue Wortwolken direkt an und berücksichtigt manuell ausgeblendete Begriffe', () => {
    const q = newQuestion('cloud')
    expect(q).toMatchObject({ show: true, review: false })
    const result = aggregate(round, q, [vote(['Musik']), vote(['Freude'])])
    expect(approved(q, result, []).words).toEqual(result.words)
    expect(approved(q, result, [{ kind: 'decision', round, word: 'musik', allow: false }]).words).toEqual([
      ['Freude', 1],
    ])
  })
  it('wertet bestehende Runden mit mehreren Begriffen je Abgabe weiterhin aus', () => {
    const q = { ...newQuestion('cloud'), limit: 3, review: true }
    const result = aggregate(round, q, [
      vote([' Freude ', 'freude', 'Gute   Musik']),
      vote(['FREUDE']),
      vote([' ']),
      vote(['x'.repeat(33)]),
    ])
    expect(result.words).toEqual([
      ['Freude', 2],
      ['Gute Musik', 1],
    ])
    expect(approved(q, result, []).words).toEqual([])
    const decision = { kind: 'decision' as const, round, word: 'freude', allow: true }
    expect(approved(q, result, [decision]).words).toEqual([['Freude', 2]])
    expect(approved({ ...q, review: false }, result, [{ ...decision, allow: false }]).words).toEqual([
      ['Gute Musik', 1],
    ])
  })
})
describe('Vorlagen und Archiv', () => {
  it('blockiert leere oder doppelte Optionen vor dem Start', () => {
    const q = { ...newQuestion('single'), text: 'Was gefällt dir?' }
    const survey = { title: 'Test', theme: 0, questions: [q] }
    expect(issue(survey)).toBeTruthy()
    q.options = [' Musik', 'musik']
    expect(issue(survey)).toBeTruthy()
    q.options = ['Musik', 'Gespräch']
    expect(issue(survey)).toBe('')
  })
  it('zählt Unicode-Zeichen einschließlich der Anführungszeichen', () => {
    expect(encode('😀', 3)).toEqual('"😀"')
    expect(() => encode('ABC', 4)).toThrow()
  })
  it('rekonstruiert große Wortwolken und erkennt fehlende Teile', async () => {
    const rows: Stored<RecordData>[] = []
    const data: Round = {
      kind: 'result',
      session: uid(),
      round,
      time: '2026',
      position: 0,
      result: {
        count: 600,
        counts: [],
        words: Array.from({ length: 600 }, (_, i) => ['Beispielbegriff ' + i, 1]),
      },
    }
    await saveRecord(data, async (record) => {
      encode(record)
      rows.push({ ...record, id: rows.length + 1 })
      return rows.length
    })
    expect(rows.length).toBeGreaterThan(1)
    expect(restoreRecords(rows.slice(0, -1))).toEqual([])
    expect(restoreRecords(rows)[0]).toMatchObject(data)
    expect(() => restoreRecords(rows.slice(1))).toThrow()
  })
})
