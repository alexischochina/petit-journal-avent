<script setup lang="ts">
const props = defineProps<{href: string}>()

const isMusic = computed(() => /spotify|deezer|music\.apple|youtube|soundcloud/i.test(props.href))
</script>

<template>
    <p class="reveal-link">
        <a class="action ga-btn" :href="href" target="_blank" rel="noopener noreferrer">
            {{ isMusic ? 'Écouter' : 'Ouvrir' }}<span class="sr-only"> {{ isMusic ? 'la playlist' : 'le lien' }} (nouvelle fenêtre)</span>
        </a>
    </p>
</template>

<style scoped lang="scss">
.reveal-link {
    > .action {
        text-decoration: none;
    }
}
</style>
