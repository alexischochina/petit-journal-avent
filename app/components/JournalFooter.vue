<script setup lang="ts">
defineProps<{sender: string}>()
</script>

<template>
    <footer class="journal-footer" role="contentinfo">
        <OrnAcorn />
        <p class="mention ga-kicker">Imprimé avec amour par {{ sender }} · Édition limitée à 1 exemplaire</p>
        <OrnAcorn />
    </footer>
</template>

<style scoped lang="scss">
.journal-footer {
    display: flex;
    gap: var(--space-3);
    align-items: center;
    justify-content: center;
    padding-top: var(--space-4);
    border-top: 1px solid var(--ligne);
    color: var(--or-fonce);

    > .mention {
        text-align: center;
    }
}
</style>
