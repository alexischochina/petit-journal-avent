const MIME_TYPES: Record<string, string> = {jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp'}

export default defineEventHandler(async (event) => {
    assertSecretSlug(event)
    const entry = requireUnlockedEntry(event, requestDate(event).today)
    const key = mediaKey(entry)
    const image = key ? await useStorage('assets:media').getItemRaw(key) : null
    if (!key || !image) {
        throw createError({statusCode: 404, statusMessage: 'Not Found'})
    }
    setResponseHeaders(event, {
        'Content-Type': MIME_TYPES[key.split('.').pop()!.toLowerCase()] ?? 'application/octet-stream',
        'Cache-Control': 'private, max-age=3600',
    })
    return image
})
