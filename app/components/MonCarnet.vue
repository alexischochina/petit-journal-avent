<script setup lang="ts">
import type {EditionSummary} from '#shared/types/journal'
import {TYPE_LABELS} from '~/utils/journal'

defineProps<{editions: EditionSummary[]}>()
defineEmits<{open: [door: number]}>()

const titleId = useId()
const labels = TYPE_LABELS
</script>

<template>
    <section class="mon-carnet" :aria-labelledby="titleId">
        <h2 :id="titleId" class="title ga-kicker">Mon carnet · déjà ouvertes</h2>
        <ol v-if="editions.length" class="entries" role="list">
            <li v-for="edition in editions" :key="edition.day" class="item">
                <button type="button" class="entry" @click="$emit('open', edition.day)">
                    <span class="num">{{ edition.day }}</span>
                    <span class="headline">{{ edition.headline ?? `Édition du ${edition.day} décembre` }}</span>
                    <span class="tag">{{ labels[edition.type] }}</span>
                </button>
            </li>
        </ol>
        <p v-else class="empty">Tes éditions ouvertes se rangeront ici ✦</p>
    </section>
</template>

<style scoped lang="scss">
.mon-carnet {
    padding: var(--space-6) var(--space-6) var(--space-3);
    border-radius: var(--radius-lg);
    background: var(--creme-deep);

    > .title {
        color: var(--encre-douce);
    }

    > .entries {
        margin-top: var(--space-3);

        > .item {
            border-top: 1px solid var(--ligne);

            > .entry {
                display: flex;
                gap: var(--space-3);
                align-items: center;
                width: 100%;
                padding: var(--space-2) 0;
                border: 0;
                background: none;
                text-align: left;
                cursor: pointer;

                > .num {
                    display: grid;
                    flex: none;
                    place-items: center;
                    width: 2.8rem;
                    height: 2.8rem;
                    border-radius: var(--radius-pill);
                    background: var(--sapin);
                    color: var(--creme);
                    @include typography-mixins.entry-number();
                }

                > .headline {
                    flex: 1;
                    color: var(--encre);
                    @include typography-mixins.entry();
                }

                > .tag {
                    color: var(--sapin);
                    @include typography-mixins.note-xs();
                }
            }
        }
    }

    > .empty {
        margin: var(--space-3) 0 var(--space-2);
        color: var(--sapin);
        @include typography-mixins.note-xs();
    }
}
</style>
