<script setup lang="ts">
import type {NuxtError} from '#app'

const props = defineProps<{error: NuxtError}>()
const notFound = computed(() => props.error.statusCode === 404)
</script>

<template>
    <main class="journal-error">
        <p class="kicker ga-kicker">{{ notFound ? 'Erreur 404' : 'Erreur' }}</p>
        <h1 class="title">{{ notFound ? 'Cette page n\'existe pas' : 'La rédaction a fait une coquille' }}</h1>
        <p class="text">{{ notFound ? 'Rien à lire ici ✦' : 'Réessaie dans un instant ✦' }}</p>
    </main>
</template>

<style scoped lang="scss">
.journal-error {
    max-width: 56rem;
    margin: 0 auto;
    padding: 12rem var(--space-6);
    text-align: center;

    > .kicker {
        color: var(--houx);
    }

    > .title {
        margin: var(--space-3) 0;
        color: var(--sapin);
        @include typography-mixins.headline();
    }

    > .text {
        color: var(--sapin-clair);
        @include typography-mixins.note-sm();
    }
}
</style>
