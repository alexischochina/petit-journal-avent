<script setup lang="ts">
import type {DoorType, Voucher} from '#shared/types/journal'
import {formatNumericDate} from '~/utils/journal'

const props = defineProps<{door: number, type: DoorType, voucher: Voucher, smsTo: string}>()
const {used, markUsed} = useJournalStorage()

const isDefi = computed(() => props.type === 'defi')
const isUsed = computed(() => used.value.includes(props.door))
const kicker = computed(() => {
    const validity = props.voucher.validUntil ? ` · valable jusqu'au ${formatNumericDate(props.voucher.validUntil)}` : ''
    return `Case ${props.door}${validity}`
})
// Un bon peut être « renouvelable sans limite » (case 1) : le bouton reste actif une fois utilisé.
const action = computed(() => {
    if (isDefi.value) {
        return 'Défi relevé'
    }
    return isUsed.value ? 'Je l\'utilise encore' : 'Je l\'utilise'
})
// `?&body=` : forme comprise à la fois par iOS et par Android.
const smsHref = computed(() => {
    const body = isDefi.value
        ? `Défi relevé : « ${props.voucher.title} » (case ${props.door}) ✦`
        : `Je veux utiliser mon bon « ${props.voucher.title} » (case ${props.door}) ✦`
    return `sms:${props.smsTo}?&body=${encodeURIComponent(body)}`
})
</script>

<template>
    <div class="voucher-ticket ga-ticket" :class="{'ga-ticket--defi': isDefi, 'ga-ticket--used': isUsed}">
        <div class="ga-ticket__stub" aria-hidden="true">
            <span>{{ isDefi ? 'DÉFI' : 'BON POUR' }}</span>
        </div>
        <div class="ga-ticket__body">
            <p class="ga-ticket__kicker ga-kicker">{{ kicker }}</p>
            <h3 class="ga-ticket__title">
                <span class="sr-only">{{ isDefi ? 'Défi :' : 'Bon pour :' }} </span>{{ voucher.title }}
            </h3>
            <p v-if="voucher.details" class="ga-ticket__meta">{{ voucher.details }}</p>
            <p v-if="smsTo" class="action">
                <a class="ga-btn" :href="smsHref" @click="markUsed(door)">{{ action }}</a>
                <span v-if="isUsed" class="sr-only"> (déjà utilisé)</span>
            </p>
        </div>
    </div>
</template>

<style scoped lang="scss">
.voucher-ticket {
    // L'opacité .55 du design passerait le texte sous 4,5:1 : seul le talon est grisé, le tampon signale l'état.
    &.ga-ticket--used {
        opacity: 1;

        > .ga-ticket__stub {
            opacity: .55;
            filter: grayscale(1);
        }

        > .ga-ticket__body::after {
            top: auto;
            bottom: var(--space-4);
        }
    }

    > .ga-ticket__body > .action > .ga-btn {
        text-decoration: none;
    }
}
</style>
