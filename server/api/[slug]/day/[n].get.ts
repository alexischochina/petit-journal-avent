export default defineEventHandler(async (event) => {
    const slug = assertSecretSlug(event)
    const {today, preview} = requestDate(event)
    const entry = requireUnlockedEntry(event, today)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return publicDay(entry, {preview, slug, mediaKeys: await mediaKeys(), editions: editionsBefore(daysFile, entry.day)})
})
