// Contrôle lancé après `nuxt build` : aucun contenu de case ne doit se retrouver dans les fichiers servis
// tels quels au navigateur (JS, CSS, HTML, JSON statiques). Le contenu ne sort que par les routes API.
import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs'
import {join, relative} from 'node:path'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const file = JSON.parse(readFileSync(join(root, 'content/days.json'), 'utf8'))
const outputs = ['.output/public', '.vercel/output/static'].map(dir => join(root, dir)).filter(dir => existsSync(dir))

if (!outputs.length) {
    console.error('check-leaks : aucune sortie de build trouvée (.output/public ou .vercel/output/static)')
    process.exit(1)
}

const sentinels = new Set(['À COMPLÉTER'])
for (const entry of file.days) {
    if (entry.headline?.length >= 12) {
        sentinels.add(entry.headline)
    }
    if (entry.text?.length >= 40) {
        sentinels.add(entry.text.slice(0, 40))
    }
    if (entry.cachette?.cadeau) {
        sentinels.add(entry.cachette.cadeau.slice(0, 40))
    }
    for (const todo of entry.todo ?? []) {
        sentinels.add(todo.slice(0, 40))
    }
}

const TEXT_FILE = /\.(m?js|css|html|json|txt|map|svg|xml)$/

function* walk(dir) {
    for (const name of readdirSync(dir)) {
        const path = join(dir, name)
        if (statSync(path).isDirectory()) {
            yield* walk(path)
        } else if (TEXT_FILE.test(name)) {
            yield path
        }
    }
}

// Les bundles peuvent échapper les accents (\u00e9) et les apostrophes : on compare sur le texte décodé.
const decode = content => content
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\(['"\\])/g, '$1')

const leaks = []
let scanned = 0
for (const output of outputs) {
    for (const path of walk(output)) {
        scanned++
        const content = decode(readFileSync(path, 'utf8'))
        for (const sentinel of sentinels) {
            if (content.includes(sentinel)) {
                leaks.push(`${relative(root, path)} contient « ${sentinel} »`)
            }
        }
    }
}

if (leaks.length) {
    for (const leak of leaks) {
        console.error(`  ✖ ${leak}`)
    }
    console.error(`check-leaks : ${leaks.length} fuite(s) de contenu dans la sortie navigateur, build refusé.`)
    process.exit(1)
}
console.log(`check-leaks : OK, ${scanned} fichier(s) navigateur sans contenu de case (${sentinels.size} témoins).`)
