/**
 * Garde-fous communs aux routes API : slug secret de l'URL, date effective de la requête (aperçu
 * compris) et case demandée, refusée tant qu'elle n'est pas ouverte.
 */
import type {H3Event} from 'h3'
import {isUnlocked, resolveRequestDate, safeEqual, type PlainDate, type RequestDate} from './calendar'
import type {DayEntry} from './content'
import {daysFile} from './days'

/** Slug de l'URL s'il correspond au secret, sinon 404 comme une route inexistante. Secret vide : tout est fermé. */
export function assertSecretSlug(event: H3Event): string {
    const slug = getRouterParam(event, 'slug') ?? ''
    const {secretSlug} = useRuntimeConfig(event)
    if (!safeEqual(slug, secretSlug ? `marie-${secretSlug}` : '')) {
        throw createError({statusCode: 404, statusMessage: 'Not Found'})
    }
    return slug
}

/** `?preview=<jeton>&date=AAAA-MM-JJ` n'est honoré qu'avec le bon jeton. */
export function requestDate(event: H3Event): RequestDate {
    return resolveRequestDate(getQuery(event), useRuntimeConfig(event).previewToken)
}

/** Case du paramètre `n` : 404 si elle n'existe pas, 403 sans aucun contenu tant qu'elle est fermée. */
export function requireUnlockedEntry(event: H3Event, today: PlainDate): DayEntry {
    const door = Number(getRouterParam(event, 'n'))
    const entry = daysFile.days.find(item => item.day === door)
    if (!entry) {
        throw createError({statusCode: 404, statusMessage: 'Not Found'})
    }
    if (!isUnlocked(door, today, daysFile.annee)) {
        throw createError({statusCode: 403, statusMessage: 'Patience'})
    }
    return entry
}

/** Photos présentes dans `content/media`, embarquées dans la fonction serveur. */
export async function mediaKeys(): Promise<Set<string>> {
    return new Set(await useStorage('assets:media').getKeys())
}
