/**
 * Contenu des cases tel qu'il peut partir au navigateur : `cachette.cadeau` jamais, `todo` seulement en
 * aperçu, tout champ visible encore « À COMPLÉTER » remplacé par null, et la photo seulement si son
 * fichier existe. Fonctions pures : le fichier de contenu et la liste des photos sont passés en paramètre.
 */
import type {CalendarSummary, DoorType, EditionSummary, PublicDay} from '../../shared/types/journal.ts'
import {
    countdown,
    dodosLabel,
    editionNumber,
    formatLongDate,
    formatShortDate,
    todayDoor,
    toIsoDate,
    unlockedDoors,
    type PlainDate,
} from './calendar.ts'

export const INCOMPLETE_MARKER = 'À COMPLÉTER'
export const DOOR_TYPES: readonly DoorType[] = ['note', 'photo', 'video', 'bon', 'defi', 'cachette', 'indice', 'collector']

/** Une case telle qu'écrite dans `content/days.json`. */
export interface DayEntry {
    day: number
    type: DoorType
    kicker: string | null
    headline: string | null
    text: string | null
    signature: string | null
    media: string | null
    poster: string | null
    caption: string | null
    voucher: {title: string | null, details: string | null, validUntil: string | null} | null
    cachette: {indice: string | null, cadeau: string | null} | null
    liste?: {titre: string | null, items: string[]} | null
    lien?: string | null
    todo: string[]
}

export interface DaysFile {
    destinataire: string
    expediteur: string
    annee: number
    timezone: string
    smsVers: string
    days: DayEntry[]
}

export interface PublicDayOptions {
    preview: boolean
    slug: string
    mediaKeys: ReadonlySet<string>
    /** Sommaire joint aux seules cases `collector` (voir `editionsBefore`). */
    editions?: EditionSummary[]
}

export function isIncomplete(value: unknown): boolean {
    return typeof value === 'string' && value.includes(INCOMPLETE_MARKER)
}

const clean = (value: string | null | undefined): string | null =>
    typeof value === 'string' && value.trim() !== '' && !isIncomplete(value) ? value : null

const cleanLink = (value: string | null | undefined): string | null => {
    const link = clean(value)
    return link && /^https?:\/\//.test(link) ? link : null
}

/** Champs d'une case qui partent au navigateur, avec leur chemin : ce que contrôle le garde-fou de build. */
export function visibleFields(entry: DayEntry): Array<[string, string | null]> {
    return [
        ['kicker', entry.kicker],
        ['headline', entry.headline],
        ['text', entry.text],
        ['signature', entry.signature],
        ['caption', entry.caption],
        ['lien', entry.lien ?? null],
        ['voucher.title', entry.voucher?.title ?? null],
        ['voucher.details', entry.voucher?.details ?? null],
        ['voucher.validUntil', entry.voucher?.validUntil ?? null],
        ['cachette.indice', entry.cachette?.indice ?? null],
        ['liste.titre', entry.liste?.titre ?? null],
        ...(entry.liste?.items ?? []).map((item, index): [string, string] => [`liste.items.${index}`, item]),
    ]
}

/** Nom du fichier photo d'une case (`/media/07.jpg` → `07.jpg`), ou null. */
export function mediaKey(entry: DayEntry): string | null {
    return entry.media?.split('/').pop() || null
}

/** Version navigateur d'une case. La photo pointe vers la route média, qui revérifie la date. */
export function publicDay(entry: DayEntry, options: PublicDayOptions): PublicDay {
    const key = mediaKey(entry)
    const voucherTitle = clean(entry.voucher?.title)
    const indice = clean(entry.cachette?.indice)
    const items = (entry.liste?.items ?? []).map(clean).filter((item): item is string => item !== null)
    const day: PublicDay = {
        day: entry.day,
        type: entry.type,
        kicker: clean(entry.kicker),
        headline: clean(entry.headline),
        text: clean(entry.text),
        signature: clean(entry.signature),
        media: key && options.mediaKeys.has(key) ? `/api/${options.slug}/media/${entry.day}` : null,
        caption: clean(entry.caption),
        voucher: voucherTitle
            ? {title: voucherTitle, details: clean(entry.voucher?.details), validUntil: clean(entry.voucher?.validUntil)}
            : null,
        cachette: indice ? {indice} : null,
        liste: items.length ? {titre: clean(entry.liste?.titre), items} : null,
        lien: cleanLink(entry.lien),
    }
    if (entry.type === 'collector') {
        day.editions = options.editions ?? []
    }
    if (options.preview) {
        day.todo = [...entry.todo]
    }
    return day
}

const toEditionSummary = (entry: DayEntry): EditionSummary => ({day: entry.day, type: entry.type, headline: clean(entry.headline)})

/** Éditions antérieures à une case, dans l'ordre, pour le sommaire de la une collector. */
export function editionsBefore(file: DaysFile, door: number): EditionSummary[] {
    return file.days
        .filter(entry => entry.day < door)
        .sort((a, b) => a.day - b.day)
        .map(toEditionSummary)
}

/** Résumé pour la page : la date effective et, pour les seules cases déjà ouvrables, leur type et leur titre. */
export function calendarSummary(file: DaysFile, today: PlainDate, preview: boolean): CalendarSummary {
    const unlocked = unlockedDoors(today, file.annee)
    return {
        today: toIsoDate(today),
        edition: {number: editionNumber(today, file.annee), longDate: formatLongDate(today), shortDate: formatShortDate(today)},
        todayDoor: todayDoor(today, file.annee),
        unlocked,
        editions: file.days
            .filter(entry => unlocked.includes(entry.day))
            .sort((a, b) => a.day - b.day)
            .map(toEditionSummary),
        dodos: dodosLabel(today, file.annee),
        countdown: countdown(today, file.annee),
        destinataire: file.destinataire,
        expediteur: file.expediteur,
        smsVers: clean(file.smsVers) ?? '',
        preview,
    }
}
