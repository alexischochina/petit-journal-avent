<script setup lang="ts">
defineProps<{titre: string | null, items: string[]}>()

const titleId = useId()
</script>

<template>
    <div class="reveal-list">
        <span class="ga-washi ga-washi--rouge" aria-hidden="true" />
        <OrnCerises class="cherries ga-sticker--abs" />
        <OrnCitron class="lemon ga-sticker--abs" />
        <p v-if="titre" :id="titleId" class="label ga-kicker">{{ titre }}</p>
        <ul
            class="items"
            role="list"
            :aria-labelledby="titre ? titleId : undefined"
            :style="{'--rows': Math.ceil(items.length / 2)}"
        >
            <li v-for="(item, index) in items" :key="index" class="item" :style="{'--index': index}">
                <span class="mark" aria-hidden="true">✦</span>
                <span class="text">{{ item }}</span>
            </li>
        </ul>
    </div>
</template>

<style scoped lang="scss">
.reveal-list {
    position: relative;
    padding: var(--space-8) var(--space-8) var(--space-6) 6.4rem;
    border-radius: var(--radius-md);
    background-color: var(--papier);
    background-image: linear-gradient(90deg, transparent 4.4rem, var(--vichy-rouge) 4.4rem, var(--vichy-rouge) 4.6rem, transparent 4.6rem);
    box-shadow: var(--shadow-page);
    transform: rotate(-.8deg);

    > .cherries {
        top: -1.6rem;
        right: -1.2rem;
        width: 5.2rem;
        height: 5.2rem;
        transform: rotate(14deg);
    }

    > .lemon {
        bottom: -1.8rem;
        left: -1.4rem;
        width: 4.8rem;
        height: 4.8rem;
        transform: rotate(-18deg);
    }

    > .label {
        color: var(--houx);
        text-align: center;
    }

    > .items {
        display: grid;
        grid-template-rows: repeat(var(--rows), auto);
        grid-auto-flow: column;
        grid-template-columns: 1fr 1fr;
        column-gap: var(--space-8);
        margin-top: var(--space-2);

        > .item {
            display: flex;
            align-items: center;
            gap: var(--space-3);
            min-height: 4.4rem;
            padding: .4rem 0;
            border-bottom: 1px solid var(--ligne);

            @media (prefers-reduced-motion: no-preference) {
                animation: item-in .4s ease-out both;
                animation-delay: calc(.25s + var(--index) * .07s);
            }

            > .mark {
                flex-shrink: 0;
                color: var(--sapin);
                @include typography-mixins.list-mark();
            }

            > .text {
                color: var(--encre);
                @include typography-mixins.note-sm();
            }
        }

        > .item:nth-child(even) {
            > .mark {
                color: var(--houx);
            }
        }
    }

    @media (max-width: 600px) {
        padding: var(--space-6) var(--space-4) var(--space-4) 5.6rem;
        background-image: linear-gradient(90deg, transparent 3.8rem, var(--vichy-rouge) 3.8rem, var(--vichy-rouge) 4rem, transparent 4rem);

        > .items {
            grid-template-rows: none;
            grid-template-columns: 1fr;
            grid-auto-flow: row;
        }
    }
}

@keyframes item-in {
    from {
        opacity: 0;
        transform: translateX(-.8rem);
    }
}
</style>
