import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {describe, test} from 'node:test'
import {calendarSummary, editionsBefore, INCOMPLETE_MARKER, publicDay, visibleFields, type DayEntry, type DaysFile} from '../server/utils/content.ts'

const file = JSON.parse(readFileSync(new URL('../content/days.json', import.meta.url), 'utf8')) as DaysFile
const entry = (day: number): DayEntry => file.days.find(item => item.day === day)!
const options = {preview: false, slug: 'marie-test', mediaKeys: new Set(['02.jpg', '07.jpg', '13.jpg', '20.jpg'])}
const cachettes = file.days.filter(item => item.type === 'cachette')

describe('champs qui ne doivent jamais partir au navigateur', () => {
    test('cachette.cadeau absent, même en aperçu', () => {
        assert.ok(cachettes.length > 0)
        for (const preview of [false, true]) {
            for (const item of cachettes) {
                const result = publicDay(item, {...options, preview})
                assert.deepEqual(Object.keys(result.cachette ?? {}), ['indice'])
                assert.ok(!JSON.stringify(result).includes(item.cachette!.cadeau!), `cadeau de la case ${item.day}`)
            }
        }
    })

    test('todo seulement en aperçu', () => {
        assert.equal('todo' in publicDay(entry(8), options), false)
        assert.deepEqual(publicDay(entry(8), {...options, preview: true}).todo, entry(8).todo)
    })

    test('aucun « À COMPLÉTER » hors aperçu', () => {
        for (const item of file.days) {
            assert.ok(!JSON.stringify(publicDay(item, options)).includes(INCOMPLETE_MARKER), `case ${item.day}`)
        }
    })

    test('le garde-fou ne regarde ni todo ni cadeau', () => {
        const paths = visibleFields(entry(8)).map(([path]) => path)
        assert.ok(!paths.includes('todo') && !paths.includes('cachette.cadeau'))
    })
})

describe('cases incomplètes servies dégradées', () => {
    test('lien servi seulement complet et en http(s)', () => {
        assert.equal(publicDay({...entry(21), lien: `${INCOMPLETE_MARKER} : lien`}, options).lien, null)
        assert.equal(publicDay({...entry(21), lien: 'javascript:alert(1)'}, options).lien, null)
        assert.match(publicDay(entry(21), options).lien ?? '', /^https:\/\/open\.spotify\.com\//)
    })

    test('photo absente et légende « À COMPLÉTER » : ni photo ni légende', () => {
        const result = publicDay({...entry(23), media: '/media/99.jpg', caption: `${INCOMPLETE_MARKER} : légende`}, options)
        assert.equal(result.media, null)
        assert.equal(result.caption, null)
    })

    test('case 18 sans texte tant que la lettre manque', () => {
        assert.equal(publicDay(entry(18), options).text, null)
    })

    test('liste : items et titre « À COMPLÉTER » retirés, liste vide servie à null', () => {
        const base = entry(14)
        const liste = {titre: INCOMPLETE_MARKER, items: ['Ton sourire', `${INCOMPLETE_MARKER} : un trait`]}
        assert.deepEqual(publicDay({...base, liste}, options).liste, {titre: null, items: ['Ton sourire']})
        assert.equal(publicDay({...base, liste: {titre: 'Titre', items: [INCOMPLETE_MARKER]}}, options).liste, null)
        assert.equal(publicDay(entry(9), options).liste, null)
    })

    test('photo présente : URL de la route média', () => {
        assert.equal(publicDay(entry(7), options).media, '/api/marie-test/media/7')
    })
})

describe('une collector', () => {
    test('les 23 éditions précédentes, dans l\'ordre, sans texte ni cadeau', () => {
        const editions = editionsBefore(file, 24)
        assert.deepEqual(editions.map(item => item.day), Array.from({length: 23}, (_, index) => index + 1))
        assert.deepEqual(Object.keys(editions[0]!), ['day', 'type', 'headline'])
        assert.equal(editions[13]!.headline, entry(14).headline)
    })

    test('sommaire joint à la seule case collector', () => {
        const editions = editionsBefore(file, 24)
        assert.equal(publicDay(entry(24), {...options, editions}).editions, editions)
        assert.equal('editions' in publicDay(entry(14), {...options, editions}), false)
    })
})

describe('résumé de la page', () => {
    test('le 1er décembre, rien sur les cases 2 à 24', () => {
        const summary = calendarSummary(file, {year: 2026, month: 12, day: 1}, false)
        assert.deepEqual(summary.unlocked, [1])
        assert.deepEqual(summary.editions.map(item => item.day), [1])
        assert.equal(summary.todayDoor, 1)
        const json = JSON.stringify(summary)
        for (const item of file.days.filter(future => future.day > 1)) {
            if (item.headline) {
                assert.ok(!json.includes(item.headline), `titre de la case ${item.day}`)
            }
            if (item.text) {
                assert.ok(!json.includes(item.text.slice(0, 30)), `texte de la case ${item.day}`)
            }
        }
    })

    test('le 7 décembre, les titres des cases 1 à 7', () => {
        const summary = calendarSummary(file, {year: 2026, month: 12, day: 7}, true)
        assert.deepEqual(summary.editions.map(item => item.day), [1, 2, 3, 4, 5, 6, 7])
        assert.equal(summary.edition.longDate, 'Lundi 7 décembre 2026')
        assert.equal(summary.preview, true)
    })
})
