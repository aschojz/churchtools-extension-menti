import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const { name, version } = JSON.parse(readFileSync('package.json', 'utf8'))
const digest = createHash('sha256')
for (const file of readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name))
  .sort()) {
  digest.update(file).update(readFileSync(file))
}
const archive = 'releases/' + name + '-v' + version + '-' + digest.digest('hex').slice(0, 10) + '.zip'
mkdirSync('releases', { recursive: true })
execFileSync('zip', ['-qr', archive, 'dist/', '-x', '*.map', '*.DS_Store'])
console.log('ChurchTools-Paket erstellt unter ' + archive)
