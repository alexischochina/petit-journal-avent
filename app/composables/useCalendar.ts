import type {CalendarSummary} from '#shared/types/journal'

/** Paramètres d'aperçu de l'URL (`preview`, `date`), à reprendre tels quels dans chaque appel API. */
export function usePreviewQuery() {
    const route = useRoute()
    return computed(() => {
        const query: Record<string, string> = {}
        for (const key of ['preview', 'date']) {
            const value = route.query[key]
            if (typeof value === 'string' && value) {
                query[key] = value
            }
        }
        return query
    })
}

/**
 * Résumé du calendrier pour la page, et `refresh` pour le relire (onglet rouvert le lendemain).
 * Mauvais slug ou erreur API au premier chargement : page d'erreur avec le même code ; un échec de
 * `refresh` garde le résumé déjà affiché.
 */
export async function useCalendar(slug: string) {
    const query = usePreviewQuery()
    const {data, error} = await useFetch<CalendarSummary>(`/api/${slug}/calendar`, {query})
    if (error.value || !data.value) {
        throw createError({statusCode: error.value?.statusCode ?? 500, fatal: true})
    }
    const calendar = data as Ref<CalendarSummary>

    async function refresh() {
        try {
            calendar.value = await $fetch<CalendarSummary>(`/api/${slug}/calendar`, {query: query.value})
        } catch {
            // Réseau coupé : on garde l'état affiché, le prochain retour sur la page réessaiera.
        }
    }

    return {calendar, refresh}
}
