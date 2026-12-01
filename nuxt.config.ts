import {fileURLToPath} from 'node:url'

export default defineNuxtConfig({
    compatibilityDate: '2026-11-30',
    devtools: {enabled: false},

    modules: ['@nuxt/fonts'],

    // Polices auto-hébergées : déclarées ici car elles ne sont citées que dans des variables CSS.
    fonts: {
        families: [
            {name: 'Fraunces', provider: 'google', weights: [600, 700], styles: ['normal', 'italic'], global: true},
            {name: 'DM Sans', provider: 'google', weights: [400, 500, 700], global: true},
            {name: 'Caveat', provider: 'google', weights: [500, 700], global: true},
        ],
    },

    css: [
        '~/assets/styles/tokens.css',
        '~/assets/styles/vendor/ga-bundle.css',
        '~/assets/styles/base.scss',
    ],

    vite: {
        css: {
            preprocessorOptions: {
                scss: {
                    // Mixins seulement : tout sélecteur injecté ici serait dupliqué dans chaque feuille.
                    additionalData: '@use "~/assets/styles/typography-mixins"; @use "~/assets/styles/a11y";',
                },
            },
        },
    },

    runtimeConfig: {
        // Surchargés par NUXT_SECRET_SLUG et NUXT_PREVIEW_TOKEN. Vides = page et aperçu fermés.
        secretSlug: '',
        previewToken: '',
    },

    app: {
        head: {
            htmlAttrs: {lang: 'fr'},
            title: 'Le Petit Journal de l\'Avent',
            meta: [
                {name: 'robots', content: 'noindex, nofollow'},
                {name: 'theme-color', content: '#fbf5ea'},
            ],
        },
    },

    nitro: {
        // Photos embarquées dans la fonction serveur : jamais copiées dans le dossier public.
        serverAssets: [{baseName: 'media', dir: fileURLToPath(new URL('./content/media', import.meta.url))}],
    },

    routeRules: {
        // no-referrer : le lien d'une playlist ne doit pas transmettre l'URL secrète au site visité.
        '/**': {headers: {'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer'}},
    },
})
