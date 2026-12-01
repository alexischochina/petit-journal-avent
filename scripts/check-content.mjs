// Garde-fou lancé avant `nuxt build` : schéma de content/days.json, puis contenu « À COMPLÉTER » ou
// photo manquante dans un champ envoyé au navigateur. Case déjà ouverte à la date du build (heure de
// Paris) : échec ; case future : simple avertissement. CHECK_DATE=AAAA-MM-JJ simule une autre date.
import {existsSync, readFileSync} from 'node:fs'
import {isUnlocked, parisDate, parseIsoDate, toIsoDate} from '../server/utils/calendar.ts'
import {DOOR_TYPES, isIncomplete, mediaKey, visibleFields} from '../server/utils/content.ts'

const root = new URL('../', import.meta.url)
const file = JSON.parse(readFileSync(new URL('content/days.json', root), 'utf8'))
const buildDate = process.env.CHECK_DATE ? parseIsoDate(process.env.CHECK_DATE) : parisDate()

if (!buildDate) {
    console.error(`check-content : CHECK_DATE invalide (${process.env.CHECK_DATE}), format attendu AAAA-MM-JJ`)
    process.exit(1)
}

const errors = []
const warnings = []

const numbers = file.days.map(entry => entry.day).sort((a, b) => a - b)
if (numbers.length !== 24 || numbers.some((day, index) => day !== index + 1)) {
    errors.push('il faut exactement 24 cases numérotées de 1 à 24')
}
if (isIncomplete(file.smsVers)) {
    errors.push('smsVers contient « À COMPLÉTER »')
}

for (const entry of file.days) {
    const where = `case ${entry.day}`
    if (!DOOR_TYPES.includes(entry.type)) {
        errors.push(`${where} : type inconnu « ${entry.type} »`)
    }
    if (entry.type === 'video') {
        errors.push(`${where} : le type video n'est pas pris en charge`)
    }
    if (['bon', 'defi', 'collector'].includes(entry.type) && !entry.voucher?.title) {
        errors.push(`${where} : un ${entry.type} doit avoir un voucher avec un titre`)
    }
    if (entry.type === 'cachette' && !entry.cachette?.indice) {
        errors.push(`${where} : une cachette doit avoir un indice`)
    }
    if (entry.type === 'photo' && !entry.media) {
        errors.push(`${where} : une photo doit avoir un média`)
    }
    if (!Array.isArray(entry.todo)) {
        errors.push(`${where} : todo doit être une liste`)
    }

    const problems = visibleFields(entry)
        .filter(([, value]) => isIncomplete(value))
        .map(([path]) => `${path} contient « À COMPLÉTER »`)
    const key = mediaKey(entry)
    if (key && !existsSync(new URL(`content/media/${key}`, root))) {
        problems.push(`photo ${key} absente de content/media`)
    }

    const open = isUnlocked(entry.day, buildDate, file.annee)
    for (const problem of problems) {
        if (open) {
            errors.push(`${where} (déjà ouverte) : ${problem}`)
        } else {
            warnings.push(`${where} (s'ouvre le ${entry.day} décembre) : ${problem}`)
        }
    }
}

console.log(`check-content : date du build ${toIsoDate(buildDate)} (heure de Paris)`)
for (const warning of warnings) {
    console.warn(`  ⚠ ${warning}`)
}
for (const error of errors) {
    console.error(`  ✖ ${error}`)
}
if (errors.length) {
    console.error(`check-content : ${errors.length} erreur(s), build arrêté.`)
    process.exit(1)
}
console.log(`check-content : OK (${warnings.length} avertissement(s) sur des cases futures).`)
