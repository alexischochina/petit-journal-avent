<script setup lang="ts">
defineProps<{sapin?: boolean}>()
</script>

<template>
    <svg class="ga-bow" :class="{'ga-bow--sapin': sapin}" viewBox="0 0 60 42" aria-hidden="true" focusable="false">
        <path class="bow-fill" d="M30 17C20 3 4 3 5 15c1 10 15 9 25 2z" />
        <path class="bow-fill" d="M30 17c10-14 26-14 25-2-1 10-15 9-25 2z" />
        <path class="bow-fill" d="M27 19 17 39l6-2 3 5 6-21z" />
        <path class="bow-fill" d="M33 19l10 20-6-2-3 5-6-21z" />
        <ellipse class="bow-fill" cx="30" cy="18" rx="5.5" ry="6" />
        <path class="bow-shade" d="M23 14c-5-4-11-5-14-2M37 14c5-4 11-5 14-2M27.5 15.5c1.5-1 3.5-1 5 0" />
    </svg>
</template>
