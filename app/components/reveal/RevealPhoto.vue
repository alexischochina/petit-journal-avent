<script setup lang="ts">
const props = defineProps<{src: string, ratio: string, caption: string | null, alt: string}>()

const label = computed(() => props.caption?.replace(/\s*✦\s*/g, ' ').trim() || null)
</script>

<template>
    <figure class="reveal-photo ga-polaroid" role="figure" :aria-label="label ?? undefined">
        <span class="ga-washi" aria-hidden="true" />
        <div class="ga-polaroid__img" :style="{aspectRatio: ratio}">
            <img :src="src" :alt="alt">
        </div>
        <OrnCerises class="sticker ga-sticker--abs" />
        <figcaption v-if="caption" class="ga-polaroid__cap">{{ caption }}</figcaption>
    </figure>
</template>

<style scoped lang="scss">
.reveal-photo {
    max-width: none;

    > .sticker {
        top: -1.4rem;
        right: -1.6rem;
        width: 4.6rem;
        height: 4.6rem;
        transform: rotate(10deg);
    }
}
</style>
