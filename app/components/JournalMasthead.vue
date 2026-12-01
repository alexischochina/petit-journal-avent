<script setup lang="ts">
import type {CalendarSummary} from '#shared/types/journal'

defineProps<{edition: CalendarSummary['edition'], dodos: string, recipient: string}>()
</script>

<template>
    <header class="journal-masthead ga-mast" role="banner">
        <div class="ga-mast__band ga-vichy ga-vichy--lg" aria-hidden="true" />
        <p class="ga-mast__meta ga-kicker">
            <span>{{ edition.number }}</span>
            <span>
                <span class="date -long">{{ edition.longDate }}</span>
                <span class="date -short">{{ edition.shortDate }}</span>
            </span>
            <span>Édition pour {{ recipient }}</span>
        </p>
        <OrnBow class="ga-mast__bow" />
        <h1 class="ga-mast__title">Le Petit Journal<br>de l'Avent</h1>
        <p class="ga-mast__sub">
            <OrnCerises class="sticker -left" />{{ dodos }}<OrnCitron class="sticker -right" />
        </p>
        <div class="ga-mast__rule" aria-hidden="true" />
    </header>
</template>

<style scoped lang="scss">
.journal-masthead {
    .date.-short {
        display: none;
    }

    .sticker {
        width: 3rem;
        height: 3rem;
        vertical-align: -.6rem;

        &.-left {
            margin-right: .6rem;
        }

        &.-right {
            margin-left: .6rem;
        }
    }

    @media (max-width: 600px) {
        > .ga-mast__meta {
            @include typography-mixins.kicker-compact();

            .date.-long {
                display: none;
            }

            .date.-short {
                display: inline;
            }
        }

        > .ga-mast__bow {
            display: none;
        }

        > .ga-mast__title {
            margin-top: var(--space-4);
            @include typography-mixins.masthead-compact();
        }

        > .ga-mast__sub {
            @include typography-mixins.note-compact();

            .sticker {
                width: 2.2rem;
                height: 2.2rem;
                vertical-align: -.4rem;
            }
        }
    }
}
</style>
