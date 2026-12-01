import assert from 'node:assert/strict'
import {describe, test} from 'node:test'
import {
    countdown,
    dodosLabel,
    editionNumber,
    formatLongDate,
    formatShortDate,
    isUnlocked,
    parisDate,
    resolveRequestDate,
    safeEqual,
    todayDoor,
    unlockedDoors,
} from '../server/utils/calendar.ts'

const YEAR = 2026
const at = (iso: string) => parisDate(new Date(iso))
const dec = (day: number) => ({year: YEAR, month: 12, day})

describe('ouverture des cases à minuit, heure de Paris', () => {
    test('le 30 novembre à 23:59:59, aucune case', () => {
        const today = at('2026-11-30T22:59:59Z')
        assert.deepEqual(today, {year: 2026, month: 11, day: 30})
        assert.deepEqual(unlockedDoors(today, YEAR), [])
        assert.equal(todayDoor(today, YEAR), null)
    })

    test('le 1er décembre à 00:00, la case 1 seulement', () => {
        const today = at('2026-11-30T23:00:00Z')
        assert.deepEqual(unlockedDoors(today, YEAR), [1])
        assert.equal(todayDoor(today, YEAR), 1)
    })

    test('le 7 décembre, cases 1 à 7, pas la 8', () => {
        const today = at('2026-12-07T12:00:00Z')
        assert.deepEqual(unlockedDoors(today, YEAR), [1, 2, 3, 4, 5, 6, 7])
        assert.equal(isUnlocked(8, today, YEAR), false)
    })

    test('après Noël, les 24 cases restent ouvertes', () => {
        const today = at('2027-01-05T12:00:00Z')
        assert.equal(unlockedDoors(today, YEAR).length, 24)
        assert.equal(todayDoor(today, YEAR), null)
    })

    test('numéros de case invalides refusés', () => {
        for (const door of [0, 25, 1.5, Number.NaN]) {
            assert.equal(isUnlocked(door, dec(24), YEAR), false)
        }
    })
})

describe('mode aperçu', () => {
    const now = new Date('2026-12-01T08:00:00Z')

    test('la date est honorée avec le bon jeton', () => {
        const result = resolveRequestDate({preview: 'jeton', date: '2026-12-14'}, 'jeton', now)
        assert.deepEqual(result, {today: dec(14), preview: true})
    })

    test('la date est ignorée sans jeton', () => {
        assert.deepEqual(resolveRequestDate({date: '2026-12-14'}, 'jeton', now), {today: dec(1), preview: false})
    })

    test('la date est ignorée avec un mauvais jeton', () => {
        assert.deepEqual(resolveRequestDate({preview: 'faux', date: '2026-12-14'}, 'jeton', now), {today: dec(1), preview: false})
    })

    test('aperçu fermé si le jeton serveur est vide', () => {
        assert.equal(resolveRequestDate({preview: '', date: '2026-12-14'}, '', now).preview, false)
    })

    test('une date invalide est ignorée, l\'aperçu reste actif', () => {
        assert.deepEqual(resolveRequestDate({preview: 'jeton', date: '2026-02-30'}, 'jeton', now), {today: dec(1), preview: true})
    })

    test('un paramètre répété (tableau) est refusé', () => {
        assert.equal(resolveRequestDate({preview: ['jeton'], date: '2026-12-14'}, 'jeton', now).preview, false)
    })

    test('safeEqual', () => {
        assert.equal(safeEqual('a', 'a'), true)
        assert.equal(safeEqual('a', 'b'), false)
        assert.equal(safeEqual('', ''), false)
        assert.equal(safeEqual(undefined, 'a'), false)
    })
})

describe('libellés de l\'en-tête et du compte à rebours', () => {
    test('dates en français', () => {
        assert.equal(formatLongDate(dec(1)), 'Mardi 1er décembre 2026')
        assert.equal(formatLongDate(dec(7)), 'Lundi 7 décembre 2026')
        assert.equal(formatShortDate(dec(7)), 'Lun. 7 déc.')
    })

    test('dodos avant Noël', () => {
        assert.equal(dodosLabel(dec(7), YEAR), 'plus que 18 dodos avant Noël ✦')
        assert.equal(dodosLabel(dec(24), YEAR), 'plus qu\'un dodo avant Noël ✦')
        assert.equal(dodosLabel(dec(25), YEAR), 'Joyeux Noël ✦')
    })

    test('J-x vers notre Noël à nous, puis vers Noël', () => {
        assert.deepEqual(countdown(dec(7), YEAR), {value: 'J-11', label: 'avant notre Noël à nous'})
        assert.deepEqual(countdown(dec(18), YEAR), {value: 'Jour J', label: 'c\'est notre Noël à nous ✦'})
        assert.deepEqual(countdown(dec(19), YEAR), {value: 'J-6', label: 'avant Noël'})
        assert.deepEqual(countdown(dec(24), YEAR), {value: 'J-1', label: 'avant Noël'})
        assert.equal(countdown(dec(25), YEAR), null)
    })

    test('numéro d\'édition', () => {
        assert.equal(editionNumber(dec(7), YEAR), 'N° 7')
        assert.equal(editionNumber({year: 2026, month: 11, day: 30}, YEAR), 'N° 0')
        assert.equal(editionNumber({year: 2027, month: 1, day: 2}, YEAR), 'Hors-série')
    })
})
