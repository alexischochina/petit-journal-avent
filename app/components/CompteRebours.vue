<script setup lang="ts">
import type {Countdown} from '#shared/types/journal'

defineProps<{countdown: Countdown}>()
</script>

<template>
    <section class="compte-rebours" aria-label="Compte à rebours">
        <p class="value">{{ countdown.value }}</p>
        <p class="label">{{ countdown.label }}</p>
    </section>
</template>

<style scoped lang="scss">
.compte-rebours {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    padding: var(--space-4) var(--space-6);
    border-radius: var(--radius-lg);
    background: var(--sapin);
    color: var(--creme);

    > .value {
        flex: none;
        color: var(--or);
        @include typography-mixins.countdown();
    }

    > .label {
        @include typography-mixins.countdown-text();
    }
}
</style>
