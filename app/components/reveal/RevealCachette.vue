<script setup lang="ts">
defineProps<{indice: string}>()
</script>

<template>
    <div class="reveal-cachette">
        <span class="ga-washi ga-washi--rouge" aria-hidden="true" />
        <p class="label ga-kicker">Indice</p>
        <p class="clue ga-note">{{ indice }}</p>
    </div>
</template>

<style scoped lang="scss">
.reveal-cachette {
    position: relative;
    max-width: 38rem;
    margin: 0 auto;
    padding: var(--space-6) var(--space-6) var(--space-4);
    border-radius: var(--radius-md);
    background: var(--papier);
    box-shadow: var(--shadow-page);
    text-align: center;
    transform: rotate(-1.5deg);

    > .label {
        color: var(--houx);
    }

    > .clue {
        margin-top: var(--space-1);
        color: var(--sapin);
    }
}
</style>
