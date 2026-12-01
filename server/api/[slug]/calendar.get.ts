export default defineEventHandler((event) => {
    assertSecretSlug(event)
    const {today, preview} = requestDate(event)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    return calendarSummary(daysFile, today, preview)
})
