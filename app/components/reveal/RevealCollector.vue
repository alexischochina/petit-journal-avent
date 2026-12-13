<script setup lang="ts">
import type {EditionSummary} from '#shared/types/journal'
import {TYPE_LABELS} from '~/utils/journal'

defineProps<{door: number, editions: EditionSummary[]}>()

const pad = (day: number) => String(day).padStart(2, '0')
</script>

<template>
    <div class="reveal-collector">
        <div class="front">
            <p class="title">Le Petit Journal de l'Avent</p>
            <p class="sub">Numéro collector ✦ les {{ editions.length }} éditions de ton Avent</p>
            <ul class="bar" role="list">
                <li>N° {{ door }}</li>
                <li>Édition limitée à 1 exemplaire</li>
                <li>Prix : un bisou</li>
            </ul>
        </div>
        <ul class="editions" role="list" aria-label="Sommaire des éditions">
            <li v-for="edition in editions" :key="edition.day" class="edition">
                <p class="meta">N° {{ pad(edition.day) }} · {{ edition.day === 1 ? '1er' : edition.day }} déc. · {{ TYPE_LABELS[edition.type] }}</p>
                <p class="headline">{{ edition.headline ?? `Édition du ${edition.day} décembre` }}</p>
            </li>
        </ul>
    </div>
</template>

<style scoped lang="scss">
.reveal-collector {
    padding-bottom: var(--space-2);
    border-bottom: 3px double var(--encre);

    > .front {
        text-align: center;

        > .title {
            margin: 0 6rem;
            color: var(--sapin);
            @include typography-mixins.masthead-collector();
        }

        > .sub {
            margin-top: var(--space-2);
            color: var(--sapin-clair);
            @include typography-mixins.note-sm();
        }

        > .bar {
            display: flex;
            flex-wrap: wrap;
            justify-content: space-between;
            gap: var(--space-1) var(--space-4);
            margin-top: var(--space-4);
            padding: .6rem 0;
            border-top: 3px double var(--encre);
            border-bottom: 1px solid var(--encre);
            color: var(--encre);
            @include typography-mixins.kicker();
        }
    }

    > .editions {
        column-count: 3;
        column-gap: 2.8rem;
        column-rule: 1px solid var(--ligne);
        margin-top: var(--space-6);

        > .edition {
            margin-bottom: var(--space-3);
            padding-bottom: var(--space-3);
            border-bottom: 1px dotted var(--ligne);
            break-inside: avoid;

            > .meta {
                color: var(--houx);
                @include typography-mixins.kicker();
            }

            > .headline {
                margin-top: .3rem;
                color: var(--sapin);
                @include typography-mixins.edition-title();
            }
        }
    }

    @media (max-width: 760px) {
        > .front {
            > .title {
                margin: 0 5rem;
                @include typography-mixins.masthead-collector-tablet();
            }
        }

        > .editions {
            column-count: 2;
        }
    }

    @media (max-width: 600px) {
        > .front {
            > .title {
                margin: 0 6.4rem 0 0;
                text-align: left;
                @include typography-mixins.masthead-collector-mobile();
            }

            > .sub {
                text-align: left;
            }

            > .bar {
                flex-direction: column;
                align-items: flex-start;
            }
        }

        > .editions {
            column-count: 1;
        }
    }
}
</style>
