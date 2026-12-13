<script setup lang="ts">
import type {PublicDay} from '#shared/types/journal'

const props = defineProps<{slug: string, query: Record<string, string>, unlocked: number[], todayDoor: number | null, smsTo: string}>()
const emit = defineEmits<{closed: [doors: number[]]}>()

const titleId = useId()
const dialog = ref<HTMLDialogElement>()
const heading = ref<HTMLElement>()
const collector = ref<{$el: HTMLElement}>()
const day = ref<PublicDay | null>(null)
const photoSize = ref<{width: number, height: number} | null>(null)
const failed = ref(false)
const viewed = new Set<number>()
let trigger: HTMLElement | null = null

const stamp = computed(() => String(day.value?.day ?? '').padStart(2, '0'))
const headline = computed(() => day.value?.headline ?? `Édition du ${day.value?.day} décembre`)
const bye = computed(() => (props.todayDoor === null || props.todayDoor === 24 ? 'Joyeux Noël ✦' : 'À demain, même heure ✦'))
const isCollector = computed(() => Boolean(day.value?.editions?.length))
const portrait = computed(() => Boolean(photoSize.value && photoSize.value.height > photoSize.value.width))
const previousDoor = computed(() => {
    const current = day.value?.day ?? 0
    const before = props.unlocked.filter(door => door < current)
    return before.length ? Math.max(...before) : null
})
const text = computed(() => {
    const current = day.value
    if (!current || current.text) {
        return current?.text ?? null
    }
    return current.voucher || current.cachette || current.media || current.liste || isCollector.value
        ? null
        : 'Cette édition est encore sous presse ✦'
})

// L'image passe par la route média, qui revérifie la date : on lui transmet les paramètres d'aperçu.
function mediaUrl(media: string): string {
    const query = new URLSearchParams(props.query).toString()
    return query ? `${media}?${query}` : media
}

async function measure(src: string): Promise<{width: number, height: number} | null> {
    const image = new Image()
    image.src = src
    try {
        await image.decode()
        return {width: image.naturalWidth, height: image.naturalHeight}
    } catch {
        return null
    }
}

const mediaSrc = computed(() => (day.value?.media ? mediaUrl(day.value.media) : null))

/**
 * Charge une case et précharge sa photo, pour que la modale s'ouvre avec un polaroid déjà au bon format.
 * En cas d'échec, la modale affiche un message plutôt que de rester vide.
 */
async function prepare(door: number) {
    try {
        const next = await $fetch<PublicDay>(`/api/${props.slug}/day/${door}`, {query: props.query})
        photoSize.value = next.media ? await measure(mediaUrl(next.media)) : null
        day.value = next
        failed.value = false
        viewed.add(door)
    } catch {
        day.value = null
        failed.value = true
    }
}

// Le sommaire de la case collector précède le titre : le focus part du haut pour qu'il soit lu.
function startElement(): HTMLElement | undefined {
    return collector.value?.$el ?? heading.value
}

/** Ouvre la modale sur la case chargée et focalise son début ; `from` retrouvera le focus à la fermeture. */
async function show(from: HTMLElement | null) {
    trigger = from
    dialog.value?.showModal()
    await nextTick()
    startElement()?.focus()
}

// « Case précédente » peut disparaître sur la case 1 : le focus va au nouveau titre, jamais sur body.
async function goTo(door: number) {
    await prepare(door)
    await nextTick()
    dialog.value?.scrollTo({top: 0})
    startElement()?.focus()
}

function close() {
    dialog.value?.close()
}

function onClose() {
    emit('closed', [...viewed])
    viewed.clear()
    trigger?.focus()
    trigger = null
}

// Le <dialog> natif laisse Tab sortir vers l'interface du navigateur après le dernier bouton : on boucle.
function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Tab' || !dialog.value) {
        return
    }
    const focusables = [...dialog.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]')]
        .filter(element => element.getClientRects().length > 0)
    const first = focusables[0]
    const last = focusables.at(-1)
    if (!first || !last) {
        return
    }
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === startElement())) {
        event.preventDefault()
        last.focus()
    } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
    }
}

function onBackdropClick(event: MouseEvent) {
    if (event.target === dialog.value) {
        close()
    }
}

defineExpose({prepare, show})
</script>

<template>
    <dialog ref="dialog" class="journal-page" :aria-labelledby="titleId" @close="onClose" @click="onBackdropClick" @keydown="onKeydown">
        <article v-if="day" class="sheet ga-page ga-dots" :class="{'-wide': mediaSrc || isCollector}">
            <span class="ga-washi" :class="{'ga-washi--rouge': day.day === todayDoor}" aria-hidden="true" />
            <OrnOrchidee class="sticker ga-sticker--abs" />
            <p class="ga-stamp" aria-hidden="true"><b>{{ stamp }}</b><span>déc</span></p>

            <RevealCollector
                v-if="isCollector && day.editions"
                ref="collector"
                class="collector"
                tabindex="-1"
                :door="day.day"
                :editions="day.editions"
            />
            <div class="content" :class="{'-photo': mediaSrc}">
                <div class="head">
                    <p v-if="day.kicker" class="ga-page__kicker ga-kicker">{{ day.kicker }}</p>
                    <h2 :id="titleId" ref="heading" class="ga-page__headline" tabindex="-1">{{ headline }}</h2>
                </div>
                <RevealPhoto
                    v-if="mediaSrc"
                    class="photo"
                    :class="{'-portrait': portrait}"
                    :src="mediaSrc"
                    :ratio="photoSize ? `${photoSize.width} / ${photoSize.height}` : '4 / 3'"
                    :caption="day.caption"
                    :alt="`Photo : ${headline}`"
                />
                <RevealNote class="note" :text="text" :signature="day.signature">
                    <RevealList v-if="day.liste" class="list" :titre="day.liste.titre" :items="day.liste.items" />
                </RevealNote>
            </div>

            <RevealCachette v-if="day.cachette" class="block" :indice="day.cachette.indice" />
            <RevealVoucherTicket v-if="day.voucher" class="block" :door="day.day" :type="day.type" :voucher="day.voucher" :sms-to="smsTo" />
            <RevealLink v-if="day.lien" class="block" :href="day.lien" />

            <div v-if="day.todo?.length" class="todo">
                <p class="label ga-kicker">Pense-bête · visible en aperçu seulement</p>
                <ul class="items" role="list">
                    <li v-for="item in day.todo" :key="item">{{ item }}</li>
                </ul>
            </div>

            <footer class="ga-page__foot">
                <p class="ga-page__bye">{{ bye }}</p>
                <p class="actions">
                    <button v-if="previousDoor" type="button" class="ga-btn ga-btn--ghost" @click="goTo(previousDoor)">Case précédente</button>
                    <button type="button" class="ga-btn" @click="close">Retour au sapin</button>
                </p>
            </footer>
        </article>

        <article v-else-if="failed" class="sheet ga-page ga-dots">
            <h2 :id="titleId" ref="heading" class="ga-page__headline" tabindex="-1">Édition introuvable</h2>
            <p class="error">Cette édition n'a pas pu être imprimée. Réessaie dans un instant ✦</p>
            <footer class="ga-page__foot">
                <p class="ga-page__bye">La rédaction s'excuse ✦</p>
                <p class="actions">
                    <button type="button" class="ga-btn" @click="close">Retour au sapin</button>
                </p>
            </footer>
        </article>
    </dialog>
</template>

<style scoped lang="scss">
.journal-page {
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: var(--space-12) var(--space-4);
    border: 0;
    background: var(--voile);
    overflow-y: auto;
    overscroll-behavior: contain;

    &[open] {
        display: flex;
        flex-direction: column;
        align-items: center;
    }

    &::backdrop {
        background: transparent;
    }

    > .sheet {
        width: 100%;
        max-width: 64rem;
        margin: auto 0;
        padding: 4rem 4rem 3rem;

        @media (prefers-reduced-motion: no-preference) {
            animation: sheet-in .3s ease-out;
        }

        &.-wide {
            max-width: 86rem;
        }

        > .sticker {
            bottom: 6.4rem;
            left: -1.8rem;
            width: 5.2rem;
            height: 5.2rem;
            transform: rotate(-12deg);
        }

        > .collector {
            margin-bottom: var(--space-6);
        }

        > .content {
            > .note {
                > .list {
                    margin: var(--space-6) 0 var(--space-4);
                }
            }

            &.-photo {
                display: grid;
                grid-template-areas:
                    "photo ."
                    "photo head"
                    "photo note"
                    "photo .";
                grid-template-rows: 1fr auto auto 1fr;
                grid-template-columns: 38rem 1fr;
                column-gap: 4rem;

                > .head {
                    grid-area: head;

                    > .ga-page__headline {
                        margin-right: 6rem;
                        @include typography-mixins.headline-lg();
                    }
                }

                > .photo {
                    grid-area: photo;
                    align-self: center;

                    &.-portrait {
                        width: 30rem;
                        justify-self: center;
                    }
                }

                > .note {
                    grid-area: note;
                }
            }
        }

        > .block {
            margin-top: var(--space-6);
        }

        > .error {
            color: var(--encre-douce);
        }

        > .todo {
            margin-top: var(--space-6);
            padding: var(--space-3) var(--space-4);
            border: 1px dashed var(--houx);
            border-radius: var(--radius-md);
            background: var(--papier);

            > .label {
                color: var(--houx);
            }

            > .items {
                margin-top: var(--space-2);
                color: var(--encre-douce);
                @include typography-mixins.small();
            }
        }

        > .ga-page__foot {
            flex-wrap: wrap;

            > .actions {
                display: flex;
                flex-wrap: wrap;
                gap: 1rem;
            }
        }
    }

    @media (max-width: 760px) {
        > .sheet {
            > .content.-photo {
                grid-template-areas:
                    "head"
                    "photo"
                    "note";
                grid-template-rows: auto;
                grid-template-columns: 1fr;
                row-gap: var(--space-4);

                > .photo {
                    width: 100%;
                    max-width: 32rem;
                    justify-self: center;

                    &.-portrait {
                        width: 100%;
                        max-width: 24rem;
                    }
                }
            }
        }
    }

    @media (max-width: 600px) {
        padding: var(--space-6) var(--space-4);

        > .sheet {
            padding: 3rem 1.8rem 1.8rem;

            > .sticker {
                top: -1.8rem;
                bottom: auto;
                left: -1rem;
                width: 4.4rem;
                height: 4.4rem;
            }

            > .ga-stamp {
                width: 5.6rem;
                height: 5.6rem;
            }

            > .content {
                > .head {
                    > .ga-page__kicker {
                        margin-right: 6.4rem;
                    }

                    > .ga-page__headline {
                        margin-right: 7rem;
                        @include typography-mixins.headline-mobile();
                    }
                }
            }
        }
    }
}

@keyframes sheet-in {
    from {
        opacity: 0;
        transform: translateY(1.6rem) scale(.98);
    }
}
</style>
