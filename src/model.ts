import { z } from 'zod'

export const types = {
  single: 'Einfachauswahl',
  multi: 'Mehrfachauswahl',
  cloud: 'Wortwolke',
  scale: 'Skala',
}
export const themes = ['Indigo', 'Petrol', 'Beere', 'Mitternacht']
const kind = z.enum(['single', 'multi', 'cloud', 'scale'])
const id = z.string().regex(/^[a-f0-9]{32}$/)
const index = z.number().int().min(0)
const questionSchema = z.object({
  type: kind,
  text: z.string().max(160),
  options: z.array(z.string().max(60)).max(10),
  show: z.boolean(),
  limit: z.number().int().min(1).max(10),
  review: z.boolean(),
})
export const surveySchema = z.object({
  title: z.string().max(70),
  theme: index.max(3),
  questions: z.array(questionSchema).min(1),
})
export type Question = z.infer<typeof questionSchema>
export type Survey = z.infer<typeof surveySchema>
export function newQuestion(type: Question['type']): Question {
  const cloud = type === 'cloud'
  return {
    type,
    text: '',
    options: ['single', 'multi'].includes(type) ? ['', ''] : [],
    limit: type === 'multi' ? 2 : 1,
    show: cloud,
    review: false,
  }
}
export const roomSchema = z.object({
  session: id,
  revision: id,
  title: z.string(),
  theme: index.max(3),
  total: index.positive(),
  current: z
    .object({ round: id, position: index, question: questionSchema, open: z.boolean(), visible: z.boolean() })
    .nullable(),
  qr: z.enum(['small', 'large', 'hidden']),
  pause: z.boolean(),
})
export type Room = z.infer<typeof roomSchema>
const voteSchema = z.object({
  round: id,
  submission: id,
  answer: z
    .array(z.union([index.max(10), z.string().max(32)]))
    .min(1)
    .max(10),
})
export type Vote = z.infer<typeof voteSchema>
const resultSchema = z.object({
  count: index,
  counts: z.array(index),
  words: z.array(z.tuple([z.string(), index])),
})
export type Result = z.infer<typeof resultSchema>
export const sessionSchema = z.object({
  kind: z.literal('run'),
  session: id,
  source: index,
  started: z.string(),
  survey: surveySchema,
})
export const roundSchema = z.object({
  kind: z.literal('result'),
  session: id,
  round: id,
  position: index,
  time: z.string(),
  result: resultSchema,
  parts: z.array(index.positive()).optional(),
})
export const decisionSchema = z.object({
  kind: z.literal('decision'),
  round: id,
  word: z.string(),
  allow: z.boolean(),
})
const wordPartSchema = z.object({ kind: z.literal('words'), round: id, words: resultSchema.shape.words })
export const archiveSchema = z.discriminatedUnion('kind', [
  sessionSchema,
  roundSchema,
  decisionSchema,
  wordPartSchema,
])
export type RecordData = z.infer<typeof archiveSchema>
export type Run = z.infer<typeof sessionSchema>
export type Round = z.infer<typeof roundSchema>
export type Decision = z.infer<typeof decisionSchema>
export type Stored<T> = T & { id: number }
export function uid() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(
    '',
  )
}
export function encode(value: unknown, limit = 10000) {
  const json = JSON.stringify(value)
  if (Array.from(json).length > limit)
    throw Error('Das ChurchTools-Speicherlimit von ' + limit + ' Zeichen ist überschritten.')
  return json
}
export function issue(s: Survey) {
  if (!s.title.trim()) return 'Bitte gib deiner Umfrage einen Titel.'
  for (const [i, q] of s.questions.entries()) {
    const prefix = 'Frage ' + (i + 1) + ' '
    if (!q.text.trim()) return prefix + 'braucht einen Fragetext.'
    if (q.type === 'single' || q.type === 'multi') {
      const options = q.options.map((x) => x.trim().toLocaleLowerCase('de'))
      if (options.length < 2 || options.includes('') || new Set(options).size !== options.length)
        return prefix + 'braucht mindestens zwei ausgefüllte, unterschiedliche Optionen.'
      if (q.limit > options.length) return prefix + 'erlaubt zu viele Antworten.'
    }
    if (Array.from(JSON.stringify(q)).length > 1500) return prefix + 'ist für die Live-Anzeige zu lang.'
  }
  if (Array.from(JSON.stringify(s)).length > 9500) return 'Diese Umfrage ist zu lang. Bitte teile sie auf.'
  return ''
}
export function normalize(term: string) {
  return term.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('de')
}
export function validAnswer(q: Question, answer: Vote['answer']) {
  if (!answer.length || answer.length > q.limit) return false
  if (q.type === 'cloud') return answer.every((x) => typeof x === 'string' && x.length <= 32 && normalize(x))
  if (q.type === 'scale')
    return (
      answer.length === 1 &&
      typeof answer[0] === 'number' &&
      Number.isInteger(answer[0]) &&
      answer[0] >= 1 &&
      answer[0] <= 5
    )
  return (
    (q.type === 'multi' || answer.length === 1) &&
    new Set(answer).size === answer.length &&
    answer.every((x) => typeof x === 'number' && Number.isInteger(x) && x >= 0 && x < q.options.length)
  )
}
export function aggregate(round: string, q: Question, raw: unknown[]): Result {
  const seen = new Set<string>(),
    words = new Map<string, [string, number]>()
  const counts: number[] = Array(q.type === 'scale' ? 5 : q.options.length).fill(0)
  for (const row of raw) {
    const vote = voteSchema.safeParse(row)
    if (!vote.success || vote.data.round !== round) continue
    const { submission, answer } = vote.data
    if (seen.has(submission) || !validAnswer(q, answer)) continue
    seen.add(submission)
    const local = new Set<string>()
    for (const item of answer) {
      if (typeof item === 'number') {
        counts[q.type === 'scale' ? item - 1 : item]++
        continue
      }
      const key = normalize(item)
      if (local.has(key)) continue
      local.add(key)
      const pair = words.get(key) || [item.trim().replace(/\s+/gu, ' '), 0]
      pair[1]++
      words.set(key, pair)
    }
  }
  return { count: seen.size, counts, words: [...words.values()] }
}
export function approved(q: Question, result: Result, decisions: Decision[]): Result {
  const state = new Map(decisions.map((d) => [normalize(d.word), d.allow]))
  return { ...result, words: result.words.filter(([w]) => state.get(normalize(w)) ?? !q.review) }
}

// Store the references last so an interrupted upload never looks like a closed round.
export async function saveRecord(record: RecordData, write: (data: RecordData) => Promise<number>) {
  const data = archiveSchema.parse(record)
  if (data.kind !== 'result' || Array.from(JSON.stringify(data)).length <= 10000) return write(data)
  const parts: number[] = []
  // Even a 32-character term made up of JSON escapes fits within this batch size.
  for (let i = 0; i < data.result.words.length; i += 40) {
    parts.push(await write({ kind: 'words', round: data.round, words: data.result.words.slice(i, i + 40) }))
  }
  return write({ ...data, parts, result: { ...data.result, words: [] } })
}
export function restoreRecords(rows: Stored<RecordData>[]) {
  const map = new Map(rows.map((row) => [row.id, row]))
  return rows
    .filter((row) => row.kind !== 'words')
    .map((row) => {
      if (row.kind !== 'result' || !row.parts) return row
      const words = row.parts.flatMap((id) => {
        const part = map.get(id)
        if (part?.kind !== 'words' || part.round !== row.round)
          throw Error('Das gespeicherte Ergebnis ist unvollständig.')
        return part.words
      })
      return { ...row, result: { ...row.result, words } }
    })
}
