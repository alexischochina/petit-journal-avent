/**
 * Règles de date du calendrier : jour civil à Paris, ouverture des cases, libellés datés de l'en-tête
 * et date effective d'une requête. La case N s'ouvre le N décembre à 00:00 heure de Paris et reste
 * ouverte ensuite ; une date d'aperçu n'est honorée qu'avec le bon jeton.
 */
import {createHash, timingSafeEqual} from 'node:crypto'
import type {Countdown} from '../../shared/types/journal.ts'

export const TIMEZONE = 'Europe/Paris'
export const DOOR_COUNT = 24
const DAY_MS = 86_400_000

export interface PlainDate {
    year: number
    month: number
    day: number
}

export interface RequestDate {
    today: PlainDate
    preview: boolean
}

const WEEKDAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
const MONTHS_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']

const december = (year: number, day: number): PlainDate => ({year, month: 12, day})
const capitalize = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1)
const dayOfMonth = (day: number): string => (day === 1 ? '1er' : String(day))
const weekday = (date: PlainDate): string => WEEKDAYS[new Date(Date.UTC(date.year, date.month - 1, date.day)).getUTCDay()]!

/** Date civile à Paris à l'instant `now`. */
export function parisDate(now: Date = new Date()): PlainDate {
    const parts = new Intl.DateTimeFormat('en-CA', {timeZone: TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit'})
        .formatToParts(now)
    const part = (type: string): number => Number(parts.find(item => item.type === type)?.value)
    return {year: part('year'), month: part('month'), day: part('day')}
}

/** `AAAA-MM-JJ` → date civile, ou null si la chaîne n'est pas une date réelle (30 février…). */
export function parseIsoDate(value: unknown): PlainDate | null {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null
    }
    const [year, month, day] = value.split('-').map(Number) as [number, number, number]
    const check = new Date(Date.UTC(year, month - 1, day))
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
        return null
    }
    return {year, month, day}
}

export function toIsoDate(date: PlainDate): string {
    return `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`
}

/** Nombre de jours de `from` à `to`, négatif si `to` est avant `from`. */
export function daysBetween(from: PlainDate, to: PlainDate): number {
    return Math.round((Date.UTC(to.year, to.month - 1, to.day) - Date.UTC(from.year, from.month - 1, from.day)) / DAY_MS)
}

export function isUnlocked(door: number, today: PlainDate, year: number): boolean {
    return Number.isInteger(door) && door >= 1 && door <= DOOR_COUNT && daysBetween(december(year, door), today) >= 0
}

export function unlockedDoors(today: PlainDate, year: number): number[] {
    return Array.from({length: DOOR_COUNT}, (_, index) => index + 1).filter(door => isUnlocked(door, today, year))
}

/** Numéro de la case du jour, ou null hors du 1er au 24 décembre. */
export function todayDoor(today: PlainDate, year: number): number | null {
    return today.year === year && today.month === 12 && today.day <= DOOR_COUNT ? today.day : null
}

/** Sous-titre de l'en-tête : les dodos (nuits) avant le 25 décembre, puis « Joyeux Noël ». */
export function dodosLabel(today: PlainDate, year: number): string {
    const dodos = daysBetween(today, december(year, 25))
    if (dodos > 1) {
        return `plus que ${dodos} dodos avant Noël ✦`
    }
    return dodos === 1 ? 'plus qu\'un dodo avant Noël ✦' : 'Joyeux Noël ✦'
}

/** Bloc J-x : vers le 18 décembre (« notre Noël à nous »), puis vers Noël ; null à partir du 25. */
export function countdown(today: PlainDate, year: number): Countdown | null {
    const toOurChristmas = daysBetween(today, december(year, 18))
    if (toOurChristmas > 0) {
        return {value: `J-${toOurChristmas}`, label: 'avant notre Noël à nous'}
    }
    if (toOurChristmas === 0) {
        return {value: 'Jour J', label: 'c\'est notre Noël à nous ✦'}
    }
    const toChristmas = daysBetween(today, december(year, 25))
    return toChristmas > 0 ? {value: `J-${toChristmas}`, label: 'avant Noël'} : null
}

/** Numéro d'édition de l'en-tête : le jour du mois en décembre, « N° 0 » avant, « Hors-série » après. */
export function editionNumber(today: PlainDate, year: number): string {
    if (today.year === year && today.month === 12) {
        return `N° ${today.day}`
    }
    return daysBetween(december(year, 1), today) < 0 ? 'N° 0' : 'Hors-série'
}

/** « Mardi 1er décembre 2026 » */
export function formatLongDate(date: PlainDate): string {
    return `${capitalize(weekday(date))} ${dayOfMonth(date.day)} ${MONTHS[date.month - 1]} ${date.year}`
}

/** « Mar. 1er déc. » */
export function formatShortDate(date: PlainDate): string {
    return `${capitalize(weekday(date).slice(0, 3))}. ${dayOfMonth(date.day)} ${MONTHS_SHORT[date.month - 1]}`
}

/** Égalité de deux secrets en temps constant ; toujours faux si l'un des deux est vide. */
export function safeEqual(given: unknown, expected: string): boolean {
    if (typeof given !== 'string' || !given || !expected) {
        return false
    }
    const digest = (value: string): Buffer => createHash('sha256').update(value).digest()
    return timingSafeEqual(digest(given), digest(expected))
}

/**
 * Date effective d'une requête : avec un jeton d'aperçu valide, `date` (AAAA-MM-JJ) remplace la date
 * du jour ; sans jeton valide, `date` est ignorée et la date réelle à Paris s'applique.
 */
export function resolveRequestDate(query: {preview?: unknown, date?: unknown}, previewToken: string, now: Date = new Date()): RequestDate {
    const preview = safeEqual(query.preview, previewToken)
    const forced = preview ? parseIsoDate(query.date) : null
    return {today: forced ?? parisDate(now), preview}
}
