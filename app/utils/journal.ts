import type {DoorType} from '#shared/types/journal'

export type DoorState = 'locked' | 'today' | 'available' | 'open'

/** Ordre des cases sur le sapin (SapinGrid du design system) : l'étoile, puis cinq rangées de 2 à 6. */
export const SAPIN_ROWS: number[][] = [[24], [11, 3], [17, 7, 20], [5, 22, 13, 1], [19, 9, 14, 2, 21], [6, 15, 10, 18, 4, 12]]

/** Les trois cadeaux au pied du sapin, dans leur ordre d'affichage. */
export const GIFT_ROW = [8, 23, 16]

export const TYPE_LABELS: Record<DoorType, string> = {
    note: 'Mot',
    photo: 'Photo',
    video: 'Vidéo',
    bon: 'Bon',
    defi: 'Défi',
    cachette: 'Cachette',
    indice: 'Indice',
    collector: 'Collector',
}

/** `2026-12-31` → `31/12/2026` */
export function formatNumericDate(iso: string): string {
    const [year, month, day] = iso.split('-')
    return `${day}/${month}/${year}`
}

/** Vrai si l'appareil demande moins d'animations ; toujours faux au rendu serveur. */
export function isReduceMotion(): boolean {
    return import.meta.client && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
