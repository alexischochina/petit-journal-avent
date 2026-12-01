/**
 * Mémoire locale du journal : cases déjà ouvertes et bons utilisés, propres à l'appareil. Le serveur ne
 * la connaît pas, elle est donc lue après le montage ; en aperçu, clés à part pour ne pas mélanger avec
 * un vrai parcours. Le stockage peut être indisponible (navigation privée) : tout passe par try/catch.
 */
export function useJournalStorage() {
    const opened = useState<number[]>('journal-opened', () => [])
    const used = useState<number[]>('journal-used', () => [])
    const prefix = useState<string | null>('journal-prefix', () => null)

    /** Lit le stockage une seule fois, avec les clés du mode aperçu si besoin. */
    function load(preview: boolean) {
        if (prefix.value !== null) {
            return
        }
        prefix.value = preview ? 'petit-journal:apercu:' : 'petit-journal:'
        opened.value = read(`${prefix.value}ouvertes`)
        used.value = read(`${prefix.value}bons`)
    }

    function markOpened(doors: number[]) {
        opened.value = [...new Set([...opened.value, ...doors])].sort((a, b) => a - b)
        write(`${prefix.value}ouvertes`, opened.value)
    }

    function markUsed(door: number) {
        used.value = [...new Set([...used.value, door])]
        write(`${prefix.value}bons`, used.value)
    }

    return {opened, used, load, markOpened, markUsed}
}

function read(key: string): number[] {
    try {
        const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
        return Array.isArray(value) ? value.filter(Number.isInteger) : []
    } catch {
        return []
    }
}

function write(key: string, doors: number[]) {
    try {
        localStorage.setItem(key, JSON.stringify(doors))
    } catch {
        // Stockage indisponible : l'état reste valable jusqu'au rechargement.
    }
}
