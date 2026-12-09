// Usage: node scripts/audit-names.mjs <file.md>
// Lists every backticked / dotted identifier in a doc and whether it is backed by a source file.
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const parent = path.resolve(root, '..')
const lc = (s) => s.toLowerCase()

const dictViews = fs
  .readFileSync(path.join(parent, 'V2 Data Dictionary - Views.csv'), 'utf8')
  .split(/\r?\n/)
  .map((l) => l.trim().replace(/^"|"$/g, ''))
  .filter((l) => l && lc(l) !== 'viewname')
const views = new Set(dictViews.map(lc))

// Everything that appears in the sources, as a bag of identifiers.
const known = new Set()
function addIdentifiers(text) {
  for (const m of text.matchAll(/[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*/g)) {
    known.add(lc(m[0]))
    for (const part of m[0].split('.')) known.add(lc(part))
  }
}
for (const f of fs.readdirSync(path.join(root, 'public/data'))) {
  if (f.endsWith('.csv')) addIdentifiers(fs.readFileSync(path.join(root, 'public/data', f), 'utf8'))
}
addIdentifiers(fs.readFileSync(path.join(parent, 'V2 Views - Column.csv'), 'utf8'))
for (const f of fs.readdirSync(path.join(root, 'src/data/sql'))) {
  if (f.endsWith('.sql')) addIdentifiers(fs.readFileSync(path.join(root, 'src/data/sql', f), 'utf8'))
}
addIdentifiers(fs.readFileSync(path.join(root, 'src/data/tableInfo.js'), 'utf8'))

const target = process.argv[2]
const text = fs.readFileSync(target, 'utf8')
const tokens = new Set()
for (const m of text.matchAll(/`([^`\n]+)`/g)) {
  for (const t of m[1].matchAll(/[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_*][A-Za-z0-9_*]*)*/g)) tokens.add(t[0])
}

const sqlWords = new Set(
  'select from where join on and or in as inner left right not exists null union all with is declare date at time zone unknown latest first last'.split(' '),
)
for (const t of [...tokens].sort()) {
  const low = lc(t)
  if (sqlWords.has(low) || /^[a-z]$/.test(low)) continue
  let status
  if (low.startsWith('records.')) {
    const bare = low.slice(8)
    status = bare.endsWith('*')
      ? [...views].some((v) => v.startsWith(bare.slice(0, -1))) ? 'view-prefix OK' : 'MISSING'
      : views.has(bare) ? 'view OK' : 'MISSING VIEW'
  } else if (views.has(low)) {
    status = 'view(no schema) OK'
  } else if (known.has(low)) {
    status = 'in sources'
  } else {
    status = 'NOT FOUND'
  }
  if (!status.includes('OK') && status !== 'in sources') console.log(`${status}\t${t}`)
}
console.log('-- done --')
