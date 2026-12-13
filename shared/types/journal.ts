export type DoorType = 'note' | 'photo' | 'video' | 'bon' | 'defi' | 'cachette' | 'indice' | 'collector'

export interface Voucher {
    title: string
    details: string | null
    validUntil: string | null
}

/** Une case telle qu'elle part au navigateur (voir `server/utils/content.ts`). */
export interface PublicDay {
    day: number
    type: DoorType
    kicker: string | null
    headline: string | null
    text: string | null
    signature: string | null
    media: string | null
    caption: string | null
    voucher: Voucher | null
    cachette: {indice: string} | null
    liste: {titre: string | null, items: string[]} | null
    lien: string | null
    /** Case `collector` seulement : les éditions qui la précèdent, pour le sommaire de la une. */
    editions?: EditionSummary[]
    todo?: string[]
}

export interface EditionSummary {
    day: number
    type: DoorType
    headline: string | null
}

export interface Countdown {
    value: string
    label: string
}

/** Ce que la page sait du calendrier : rien sur les cases encore fermées. */
export interface CalendarSummary {
    today: string
    edition: {number: string, longDate: string, shortDate: string}
    todayDoor: number | null
    unlocked: number[]
    editions: EditionSummary[]
    dodos: string
    countdown: Countdown | null
    destinataire: string
    expediteur: string
    smsVers: string
    preview: boolean
}
