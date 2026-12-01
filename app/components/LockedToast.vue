<script setup lang="ts">
const door = ref<number | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined

/** Affiche le message pendant 3 s ; un nouveau clic vide puis remplit la zone pour relancer l'annonce. */
async function show(target: number) {
    clearTimeout(timer)
    door.value = null
    await nextTick()
    door.value = target
    timer = setTimeout(() => {
        door.value = null
    }, 3000)
}

defineExpose({show})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
    <div class="locked-toast" role="status">
        <p v-if="door" class="message ga-toast">
            <OrnAcorn />
            <span><strong>Patience, petite curieuse</strong> · la case {{ door }} s'ouvre le {{ door }} décembre</span>
        </p>
    </div>
</template>

<style scoped lang="scss">
.locked-toast {
    position: fixed;
    right: var(--space-4);
    bottom: var(--space-6);
    left: var(--space-4);
    z-index: 10;
    display: flex;
    justify-content: center;
    pointer-events: none;

    > .message {
        @media (prefers-reduced-motion: no-preference) {
            animation: toast-in .25s ease-out;
        }
    }
}

@keyframes toast-in {
    from {
        opacity: 0;
        transform: translateY(1rem);
    }
}
</style>
