<script setup lang="ts">
import {isReduceMotion} from '~/utils/journal'

const route = useRoute()
const slug = String(route.params.slug)
const {calendar, refresh} = await useCalendar(slug)
const previewQuery = usePreviewQuery()
const storage = useJournalStorage()
const {opened} = storage

const toast = ref<{show: (door: number) => void}>()
const journal = ref<{prepare: (door: number) => Promise<void>, show: (from: HTMLElement | null) => void}>()
const flipping = ref<number | null>(null)
const opening = ref(false)

const todayEdition = computed(() => calendar.value.editions.find(edition => edition.day === calendar.value.todayDoor) ?? null)
const openedEditions = computed(() => calendar.value.editions.filter(edition => opened.value.includes(edition.day)))

function onVisibilityChange() {
    if (document.visibilityState === 'visible') {
        refresh()
    }
}

onMounted(() => {
    storage.load(calendar.value.preview)
    document.addEventListener('visibilitychange', onVisibilityChange)
})
onBeforeUnmount(() => document.removeEventListener('visibilitychange', onVisibilityChange))

async function flip(door: number) {
    if (isReduceMotion()) {
        return
    }
    flipping.value = door
    await new Promise(resolve => setTimeout(resolve, 400))
}

// Safari ne donne pas le focus à un bouton cliqué : à défaut, le focus reviendra sur la case du sapin.
function focusTarget(door: number): HTMLElement | null {
    const active = document.activeElement
    if (active instanceof HTMLElement && active !== document.body) {
        return active
    }
    return document.querySelector<HTMLElement>(`[data-door="${door}"]`)
}

async function selectDoor(door: number) {
    if (opening.value) {
        return
    }
    opening.value = true
    try {
        // Onglet resté ouvert depuis la veille : on relit la date avant de répondre « pas encore ».
        if (!calendar.value.unlocked.includes(door)) {
            await refresh()
        }
        if (!calendar.value.unlocked.includes(door)) {
            toast.value?.show(door)
            return
        }
        const trigger = focusTarget(door)
        await Promise.all([journal.value?.prepare(door), flip(door)])
        journal.value?.show(trigger)
    } finally {
        flipping.value = null
        opening.value = false
    }
}
</script>

<template>
    <div class="journal-home">
        <a class="skiplink" href="#sapin">Aller au sapin</a>
        <section v-if="calendar.preview" class="preview" aria-label="Mode aperçu">
            <p>Aperçu au {{ calendar.edition.longDate }} · les pense-bêtes sont visibles</p>
        </section>

        <div class="desk">
            <JournalMasthead :edition="calendar.edition" :dodos="calendar.dodos" :recipient="calendar.destinataire" />

            <div class="cols">
                <main id="sapin" class="treezone" aria-labelledby="sapin-title" tabindex="-1">
                    <h2 id="sapin-title" class="sr-only">Le sapin des 24 cases</h2>
                    <SapinGrid
                        :today-door="calendar.todayDoor"
                        :unlocked="calendar.unlocked"
                        :opened="opened"
                        :flipping="flipping"
                        @select="selectDoor"
                    />
                </main>

                <aside class="side" aria-label="Le journal du jour">
                    <UneDuJour
                        :today-door="calendar.todayDoor"
                        :edition="todayEdition"
                        :opened="calendar.todayDoor !== null && opened.includes(calendar.todayDoor)"
                        :before-advent="calendar.unlocked.length === 0"
                        @open="selectDoor"
                    />
                    <MonCarnet :editions="openedEditions" @open="selectDoor" />
                    <CompteRebours v-if="calendar.countdown" :countdown="calendar.countdown" />
                </aside>
            </div>

            <JournalFooter class="footer" :sender="calendar.expediteur" />
        </div>

        <LockedToast ref="toast" />
        <JournalPage
            ref="journal"
            :slug="slug"
            :query="previewQuery"
            :unlocked="calendar.unlocked"
            :today-door="calendar.todayDoor"
            :sms-to="calendar.smsVers"
            @closed="storage.markOpened"
        />
    </div>
</template>

<style scoped lang="scss">
.journal-home {
    // Les stickers posés à cheval sur les cartes ne doivent pas créer de défilement horizontal en mobile.
    overflow-x: clip;

    > .skiplink {
        position: absolute;
        top: var(--space-2);
        left: var(--space-2);
        z-index: 20;
        padding: var(--space-2) var(--space-4);
        border-radius: var(--radius-pill);
        background: var(--sapin);
        color: var(--creme);
        @include typography-mixins.small();

        &:not(:focus) {
            @include a11y.srOnly();
        }
    }

    > .preview {
        padding: var(--space-2) var(--space-4);
        background: var(--houx);
        color: var(--creme);
        text-align: center;
        @include typography-mixins.caption();
    }

    > .desk {
        max-width: 110rem;
        margin: 0 auto;
        padding: var(--space-8) 5.6rem 4rem;

        > .cols {
            display: grid;
            grid-template-columns: 1fr 34rem;
            gap: var(--space-12);
            align-items: start;
            margin-top: 4rem;

            > .treezone {
                display: flex;
                justify-content: center;
                padding: var(--space-2) 0;
            }

            > .side {
                display: flex;
                flex-direction: column;
                gap: var(--space-6);
            }
        }

        > .footer {
            margin-top: var(--space-12);
        }
    }

    @media (max-width: 980px) {
        > .desk {
            > .cols {
                grid-template-columns: 1fr;
                gap: var(--space-8);

                > .side {
                    width: 100%;
                    max-width: 48rem;
                    margin: 0 auto;
                }
            }
        }
    }

    @media (max-width: 600px) {
        > .desk {
            padding: var(--space-6) var(--space-4) var(--space-8);

            > .cols {
                margin-top: var(--space-6);
            }

            > .footer {
                margin-top: var(--space-8);
            }
        }
    }
}
</style>
