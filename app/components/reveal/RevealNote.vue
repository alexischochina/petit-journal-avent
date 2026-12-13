<script setup lang="ts">
const props = defineProps<{text: string | null, signature: string | null}>()

// Au-delà de 2 à 4 lignes manuscrites, le README RevealNote demande de passer en texte courant.
const LONG_TEXT = 220
const long = computed(() => (props.text?.length ?? 0) > LONG_TEXT)
</script>

<template>
    <div class="reveal-note">
        <p v-if="text" class="text" :class="long ? '-long' : 'ga-note'">{{ text }}</p>
        <slot />
        <p v-if="signature" class="ga-note__sign">{{ signature }}</p>
    </div>
</template>

<style scoped lang="scss">
.reveal-note {
    > .text {
        white-space: pre-line;

        &.-long {
            color: var(--encre);
            @include typography-mixins.body();
        }
    }
}
</style>
