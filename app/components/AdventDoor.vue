<script setup lang="ts">
import {GIFT_ROW, type DoorState} from '~/utils/journal'

const props = defineProps<{door: number, state: DoorState, flipping?: boolean}>()
defineEmits<{select: [door: number]}>()

const shape = computed(() => {
    if (props.door === 24) {
        return 'star'
    }
    return GIFT_ROW.includes(props.door) ? 'gift' : 'door'
})

const classes = computed(() => {
    const base = {
        star: 'ga-door--star',
        gift: 'ga-door--gift',
        door: {locked: 'ga-door--locked', open: 'ga-door--open', today: 'ga-door--today', available: 'ga-door--today'}[props.state],
    }[shape.value]
    return [base, `-${props.state}`, {'-flipping': props.flipping}]
})

const hasBow = computed(() => shape.value === 'gift' || (shape.value === 'door' && props.state === 'today'))

const label = computed(() => ({
    locked: `Case ${props.door}, s'ouvre le ${props.door} décembre`,
    today: `Case ${props.door}, à ouvrir aujourd'hui`,
    available: `Case ${props.door}, à ouvrir`,
    open: `Case ${props.door}, déjà ouverte`,
}[props.state]))
</script>

<template>
    <button type="button" class="advent-door ga-door" :class="classes" :aria-label="label" :data-door="door" @click="$emit('select', door)">
        <OrnBow v-if="hasBow" />
        <span class="ga-door__label">{{ door }}</span>
    </button>
</template>

<style scoped lang="scss">
.advent-door {
    // Jour passé pas encore ouvert : le style du jour, sans nœud ni halo (README AdventDoor).
    &.-available {
        animation: none;
    }

    &.ga-door--star,
    &.ga-door--gift {
        &.-today,
        &.-available {
            > .ga-door__label {
                color: var(--houx);
            }
        }

        &.-open > .ga-door__label {
            background: var(--sapin);
            color: var(--or);
        }
    }

    &.ga-door--gift.-today {
        animation: ga-halo 2.4s ease-in-out infinite;
    }

    // Le halo en box-shadow serait rogné par le clip-path de l'étoile : elle pulse à la place.
    &.ga-door--star.-today {
        animation: star-pulse 2.4s ease-in-out infinite;
    }

    &.-flipping {
        transform-origin: left center;
        animation: door-flip .4s ease-in forwards;
    }

    // Sur les petites cases, le numéro doré passe sous 18,66 px gras : 4:1 ne suffit plus, il passe en crème.
    @media (max-width: 600px) {
        &.ga-door--open > .ga-door__label,
        &.ga-door--star.-open > .ga-door__label,
        &.ga-door--gift.-open > .ga-door__label {
            color: var(--creme);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        &.ga-door--gift.-today,
        &.ga-door--star.-today {
            animation: none;
        }
    }
}

@keyframes star-pulse {
    0%,
    100% {
        transform: scale(1);
    }

    50% {
        transform: scale(1.06);
    }
}

@keyframes door-flip {
    to {
        transform: perspective(40rem) rotateY(-80deg);
    }
}
</style>
