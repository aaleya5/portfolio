// The small search engine behind the SmartKeep demo. BM25 is the real formula.
// "Meaning" stands in for sentence embeddings: words map to a few concepts and
// notes are compared by cosine similarity, which is the same idea in miniature.
export const NOTES = [
  'Sev usal stall near Mandvi opens at 8, go hungry',
  'Redis keys should expire after an hour',
  'Train to Ahmedabad leaves from platform 2 at 6:40',
  'Racket restrung at 24 lbs, smashes feel quicker',
  'Walk round Sursagar when stuck on a bug',
  'Postgres index took the slow query from 4s to 90ms',
  'Book a table for Ammi’s birthday on Saturday',
  'Garba practice tonight, bring dandiya and water',
]
export const QUERIES = ['cheap breakfast', 'speed up the database', 'platform 2', 'clear my head']

const CONCEPTS = {
  food: 'sev usal stall hungry breakfast eat snack lunch dinner food cheap table water',
  data: 'redis keys postgres index query database cache sql expire',
  fast: 'quicker speed slow fast 90ms 4s expire',
  travel: 'train platform ahmedabad leaves bus travel station',
  sport: 'racket smashes restrung lbs badminton court',
  calm: 'walk sursagar lake stuck clear head break rest',
  event: 'birthday saturday garba practice dandiya tonight party',
  early: 'opens 8 breakfast morning 6 40',
}
const STOP = new Set('the a an to on in at of my up and for from go should when after near'.split(' '))
export const tokens = (s) => (s.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => !STOP.has(w))

const names = Object.keys(CONCEPTS)
const dict = names.map((n) => new Set(CONCEPTS[n].split(' ')))
const vec = (s) => dict.map((d) => tokens(s).filter((t) => d.has(t)).length)
const cos = (a, b) => {
  const dot = a.reduce((n, v, i) => n + v * b[i], 0)
  return dot / (Math.hypot(...a) * Math.hypot(...b) || 1)
}

const docs = NOTES.map(tokens)
const avg = docs.reduce((n, d) => n + d.length, 0) / docs.length
export function bm25(query, k1 = 1.5, b = 0.75) {
  return docs.map((d) =>
    tokens(query).reduce((sum, t) => {
      const df = docs.filter((x) => x.includes(t)).length
      const tf = d.filter((x) => x === t).length
      const idf = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5))
      return sum + (idf * tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * d.length) / avg))
    }, 0),
  )
}
const norm = (xs) => {
  const m = Math.max(...xs)
  return xs.map((x) => (m > 0 ? x / m : 0))
}
/** weight 0 = keywords only, 1 = meaning only */
export function search(query, weight) {
  const kw = norm(bm25(query))
  const q = vec(query)
  const mean = NOTES.map((n) => cos(q, vec(n)))
  return NOTES.map((text, id) => ({ id, text, kw: kw[id] * (1 - weight), mean: mean[id] * weight }))
    .map((r) => ({ ...r, score: r.kw + r.mean }))
    .sort((a, b) => b.score - a.score || a.id - b.id)
}
