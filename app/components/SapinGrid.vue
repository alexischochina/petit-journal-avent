<script setup lang="ts">
import {GIFT_ROW, SAPIN_ROWS, type DoorState} from '~/utils/journal'

const props = defineProps<{todayDoor: number | null, unlocked: number[], opened: number[], flipping: number | null}>()
const emit = defineEmits<{select: [door: number]}>()

const rows = SAPIN_ROWS
const gifts = GIFT_ROW

function stateOf(door: number): DoorState {
    if (!props.unlocked.includes(door)) {
        return 'locked'
    }
    if (props.opened.includes(door)) {
        return 'open'
    }
    return door === props.todayDoor ? 'today' : 'available'
}
</script>

<template>
    <div class="sapin-grid ga-sapin" role="group" aria-label="Calendrier de l'Avent, 24 cases">
        <ul v-for="(row, index) in rows" :key="index" class="ga-sapin__row" :class="{'ga-sapin__star': index === 0}" role="list">
            <li v-for="door in row" :key="door">
                <AdventDoor :door="door" :state="stateOf(door)" :flipping="flipping === door" @select="emit('select', $event)" />
            </li>
        </ul>
        <div class="ga-sapin__trunk" aria-hidden="true" />
        <ul class="ga-sapin__gifts" role="list">
            <li v-for="door in gifts" :key="door">
                <AdventDoor :door="door" :state="stateOf(door)" :flipping="flipping === door" @select="emit('select', $event)" />
            </li>
        </ul>
    </div>
</template>

<style scoped lang="scss">
.sapin-grid {
    --cell: 7.4rem;
    --gap: 1.4rem;

    @media (max-width: 600px) {
        --cell: 4.6rem;
        --gap: var(--space-2);
        --vichy-size: 12px;
    }

    @media (max-width: 360px) {
        --cell: 4rem;
        --gap: .6rem;
    }
}
</style>
