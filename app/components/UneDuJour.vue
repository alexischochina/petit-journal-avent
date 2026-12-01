<script setup lang="ts">
import type {EditionSummary} from '#shared/types/journal'

const props = defineProps<{todayDoor: number | null, edition: EditionSummary | null, opened: boolean, beforeAdvent: boolean}>()
defineEmits<{open: [door: number]}>()

const hint = computed(() => {
    if (props.opened) {
        return 'Elle reste rangée dans ton carnet : tu peux la relire quand tu veux.'
    }
    return props.todayDoor === 24
        ? 'Ta case du jour t\'attend tout en haut du sapin : c\'est l\'étoile.'
        : 'Ta case du jour t\'attend sur le sapin : c\'est celle avec le nœud rouge.'
})
</script>

<template>
    <article class="une-du-jour ga-dots">
        <span class="ga-washi ga-washi--rouge" aria-hidden="true" />
        <template v-if="todayDoor">
            <p class="kicker ga-kicker">À la une · case n° {{ todayDoor }}</p>
            <h2 class="title">{{ edition?.headline ?? `Édition du ${todayDoor} décembre` }}</h2>
            <p class="text">{{ hint }}</p>
            <button type="button" class="ga-btn" @click="$emit('open', todayDoor)">
                {{ opened ? 'Relire' : 'Ouvrir' }} la case {{ todayDoor }}
            </button>
        </template>
        <template v-else-if="beforeAdvent">
            <p class="kicker ga-kicker">À la une</p>
            <h2 class="title">Première édition le 1er décembre</h2>
            <p class="text">Patience, petite curieuse ✦</p>
        </template>
        <template v-else>
            <p class="kicker ga-kicker">À la une</p>
            <h2 class="title">Les 24 éditions sont parues</h2>
            <p class="text">Ton carnet les garde toutes. Joyeux Noël ✦</p>
        </template>
        <OrnCitron class="sticker ga-sticker--abs" />
    </article>
</template>

<style scoped lang="scss">
.une-du-jour {
    position: relative;
    padding: 3rem var(--space-6) var(--space-6);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-page);

    > .kicker {
        color: var(--houx);
    }

    > .title {
        margin: var(--space-2) 0;
        color: var(--sapin);
        @include typography-mixins.headline-sm();
    }

    > .text {
        margin-bottom: var(--space-4);
        color: var(--encre-douce);
        @include typography-mixins.body-sm();
    }

    > .sticker {
        right: -1.4rem;
        bottom: -1.4rem;
        width: 5rem;
        height: 5rem;
        transform: rotate(14deg);
    }
}
</style>
