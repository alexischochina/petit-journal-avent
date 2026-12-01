# 🔍 Code Review — `feature/journal-avent`

> **Date :** 2026-12-01 · **Modèle :** Claude Opus · **Fichiers analysés :** 54 (rien n'est encore commité : review de l'arbre de travail contre `main` ; `package-lock.json`, `ga-bundle.css` copié tel quel du design system et les 3 JPEG ne sont pas relus ligne à ligne)

---

## 📊 Score global : 8.2/10

| Dimension        | Score   | Poids |
|------------------|---------|-------|
| 🔒 Sécurité      | 9/10 | 30%   |
| 📐 Conventions   | 8/10 | 30%   |
| ⚡ Performance    | 8/10 | 20%   |
| 📖 Lisibilité    | 8/10 | 10%   |
| ♿ Accessibilité | 7/10 | 10%   |

---

## 📁 Fichiers reviewés

- **Serveur** : `server/utils/calendar.ts` · `server/utils/content.ts` · `server/utils/days.ts` · `server/utils/request.ts` · `server/api/[slug]/calendar.get.ts` · `server/api/[slug]/day/[n].get.ts` · `server/api/[slug]/media/[n].get.ts` · `shared/types/journal.ts`
- **Page et composables** : `app/pages/[slug].vue` · `app/error.vue` · `app/app.vue` · `app/composables/useCalendar.ts` · `app/composables/useJournalStorage.ts` · `app/utils/journal.ts`
- **Composants** : `JournalPage.vue` · `JournalMasthead.vue` · `SapinGrid.vue` · `AdventDoor.vue` · `LockedToast.vue` · `UneDuJour.vue` · `MonCarnet.vue` · `CompteRebours.vue` · `JournalFooter.vue` · `reveal/RevealNote.vue` · `reveal/RevealPhoto.vue` · `reveal/VoucherTicket.vue` · `orn/*.vue` (5)
- **Styles** : `assets/styles/tokens.css` · `_typography-mixins.scss` · `_a11y.scss` · `base.scss` · `vendor/ga-bundle.css`
- **Build et tests** : `scripts/check-content.mjs` · `scripts/check-leaks.mjs` · `tests/calendar.test.ts` · `tests/content.test.ts` · `package.json` · `nuxt.config.ts` · `vercel.json` · `tsconfig.json` · `.nvmrc` · `.env.example` · `.gitignore` · `public/robots.txt`
- **Contenu** : `content/days.json` (légende de la case 2, `todo` photo vidés) · `content/media/07.jpg`, `13.jpg`, `20.jpg` (rotation appliquée, allégées)
- **Plan** : `_ressources/plans/2612010001-journal-avent.md`

---

## ✅ Bonnes pratiques

- **Le contenu futur ne quitte jamais le serveur** : `days.json` n'est importé que sous `server/`, l'API ne renvoie que les cases ouvertes, `cachette.cadeau` est retiré dans tous les cas et `todo` hors aperçu (`server/utils/content.ts`). C'est vérifié trois fois : par des tests unitaires, au build par `check-leaks.mjs`, qui cherche 61 chaînes témoins dans la sortie navigateur, et par une fuite provoquée exprès, bien détectée.
- **Secrets solides** : le slug et le jeton sont en variables d'environnement, comparés à temps constant (`safeEqual`, haché en SHA-256 + `timingSafeEqual`). Un secret vide ferme tout au lieu de tout ouvrir. Un paramètre répété (tableau) est refusé.
- **En-têtes défensifs** : `Cache-Control: no-store` sur les JSON, `private` sur les images, `X-Robots-Tag` et `robots.txt`. `Referrer-Policy: no-referrer` empêche un lien externe de recevoir l'URL secrète. `lien` n'accepte que `http(s)`, et aucun `v-html` n'est utilisé.
- **Logique de date isolée et testée** : fonctions pures, bascule de minuit testée aux deux bornes, et un test de mutation confirme que les tests échouent si la règle casse.
- **Garde-fou de build utile et peu bruyant** : il échoue seulement pour une case déjà ouverte et avertit pour les cases futures. À l'exécution, une case incomplète est servie dégradée : la 23 sans polaroid, la 21 sans lien, la 18 avec « sous presse ».
- **Modale accessible** : `<dialog>` natif nommé par son `h2`, focus sur le titre à l'ouverture, piège Tab et Maj+Tab, Échap. Le focus revient au déclencheur, avec un repli pour Safari, et ne retombe jamais sur `body` avec « Case précédente ». S'y ajoutent une zone live persistante pour le toast, un lien d'évitement et des animations conditionnées à `prefers-reduced-motion`, via `isReduceMotion()` côté JS.
- **Conventions du projet respectées** :
  - aucune typo écrite à la main, tout passe par `typography-mixins.*`, toujours en dernière position ;
  - RSCSS dans le SCSS du projet ;
  - commentaires réservés aux comportements surprenants (Safari, `?&body=`, halo rogné par le `clip-path`) ;
  - docblocks sur les utils et composables.
- **Stockage local robuste** : `try/catch`, lecture après le montage pour éviter un écart d'hydratation, et clés séparées en aperçu.

---

## ❌ Problèmes critiques

Aucun problème critique : pas de faille, pas de bug bloquant au clavier ou au lecteur d'écran.

---

## ⚠️ Avertissements

**`app/pages/[slug].vue` L.126-149 · `app/components/SapinGrid.vue` L.24-27** — La mise en page reste uniquement desktop :
- la grille est fixe (`1fr 34rem` plus 5,6rem de marges) ;
- les cases font 7,4rem ;
- à 320 px, la page déborde de 657 px (reflow WCAG 1.4.10 en échec).

Le lien part par SMS, et Marie l'ouvrira probablement sur son téléphone demain matin : elle aurait un défilement horizontal et une colonne de droite écrasée. C'est prévu au plan (étape 25), mais c'est le premier risque produit si on met en ligne avant.
> 💡 Suggestion : faire l'étape 25 avant d'envoyer le lien, ou dire à Marie d'ouvrir le calendrier sur ordinateur pour la case 1. Au minimum, sous 980 px : une seule colonne, `--cell: 4.6rem` et les règles `ga-mast--compact` en media query.

**`app/pages/[slug].vue` L.6 et L.37-41** — Le résumé du calendrier n'est chargé qu'une fois. Un onglet resté ouvert ou restauré le lendemain matin, fréquent sur iPhone, garde l'état de la veille : un clic sur la case du jour affiche « Patience, petite curieuse » alors qu'elle est ouverte, jusqu'à ce qu'on recharge la page.
> 💡 Suggestion : appeler `refresh()` sur `useFetch` au retour de `visibilitychange` (page visible) et avant d'afficher le toast. Ça coûte une requête et supprime le faux « pas encore ».

**`app/components/reveal/VoucherTicket.vue` L.31 (classe `ga-ticket--used`, `ga-bundle.css` L.214)** — L'état « utilisé » du design system passe par `opacity: .55` sur tout le ticket. Les contrastes tombent alors à 2,2:1 pour le surtitre, 2,38:1 pour les détails et 2,9:1 pour le titre, sous le seuil AA de 4,5:1. C'est un point de créa.
> 💡 Suggestion : garder le tampon « Utilisé ✦ » et griser seulement le talon (`filter: grayscale(1)` sur `.ga-ticket__stub`), ou baisser l'opacité uniquement sur le talon. Le texte reste ainsi lisible.

**`app/components/JournalPage.vue` L.118 · `app/components/reveal/RevealPhoto.vue` L.16-22** — L'`alt` de la photo reprend la légende, aussi présente dans `<figcaption>` : un lecteur d'écran la lit deux fois, « ✦ » compris. Par ailleurs, la `figure` n'a ni `role="group"` ni `aria-label`, que demande la checklist RGAA (`f-a11y`).
> 💡 Suggestion : `<figure role="group" :aria-label="caption">`, avec un `alt` qui décrit l'image. Ce texte doit venir d'Alexis, par exemple un champ `alt` dans `days.json` : on n'invente pas de contenu. En attendant, utiliser `alt` = « Photo : {titre} » et retirer « ✦ » du nom accessible.

**`app/pages/[slug].vue` L.37-46** — Rien n'empêche un double clic pendant les 400 ms de la bascule. Deux `prepare()` partent en parallèle : la réponse la plus lente l'emporte, ce qui peut ne pas correspondre à la dernière case cliquée, et les deux cases sont marquées ouvertes.
> 💡 Suggestion : `if (flipping.value !== null) return` en tête de `selectDoor`, ou un drapeau `opening`.

**`app/components/reveal/RevealPhoto.vue` L.31-34** — Le composant fixe sa propre largeur (`width: 30rem`) et son placement (`justify-self: center`) en mode portrait. La règle `f-rscss` §5 réserve ce placement au layout parent.
> 💡 Suggestion : exposer la variante (`-portrait` déjà posée sur la racine) et placer la règle dans `JournalPage.vue` (`> .columns > .reveal-photo.-portrait { … }`).

**`app/assets/styles/base.scss` L.11** — Le commentaire « La page ne défile pas derrière une page de journal ouverte » paraphrase `&:has(dialog[open]) { overflow: hidden; }`. C'est du CSS simple, que la règle `f-code-comments` demande de ne pas commenter.
> 💡 Suggestion : supprimer le commentaire.

**`app/assets/styles/tokens.css` L.1 · `app/assets/styles/_typography-mixins.scss` L.43** — Il s'agit d'un en-tête de fichier et d'un en-tête de section (« Variantes des maquettes… ») qui paraphrasent le contenu (`f-code-comments`). Dans `_typography-mixins.scss`, les deux premières lignes sont à garder : elles signalent la contrainte « mixins seulement ».
> 💡 Suggestion : retirer le commentaire de `tokens.css` L.1 et l'en-tête de section L.43. Garder les lignes d'usage de chaque mixin.

---

## 💡 Suggestions

- **`JournalPage.vue` L.41-50 · `RevealPhoto.vue` L.5** : le polaroid démarre en 4:3, puis passe en portrait au chargement de l'image, ce qui fait sauter la mise en page à l'ouverture des cases 7 et 13. Précharger l'image dans `prepare()` (`new Image()` puis `decode()`) avant `show()` supprime ce saut et le cadre vide.
- **`JournalPage.vue` L.117-129** : le surtitre, le titre et `RevealNote` sont écrits deux fois, en version photo et sans photo. Un seul markup avec `grid-template-areas` sur `.sheet.-wide` éviterait que les deux branches divergent, par exemple avec deux `ref="heading"`.
- **`JournalPage.vue` L.213** : il reste une ligne vide après `> .txt {`, issue du retrait de `padding-top`. **`[slug].vue` L.57** : `class="masthead"` n'est utilisé par aucune règle.
- **`AdventDoor.vue` L.25-30** : le nom accessible « Case 7, à ouvrir aujourd'hui » contient le texte visible « 7 », mais ne commence pas par lui, contrairement à la recommandation label-in-name de `f-a11y`. C'est le libellé imposé par le brief : à garder, ou à passer en « 7, case du 7 décembre… » si un audit le relève.
- **`nuxt.config.ts` L.38-45** : héberger les polices sur le site (`@nuxt/fonts`) éviterait un appel à Google à chaque visite, pour la vie privée et le premier affichage.
- **Fin d'implémentation** : `f-implement` demande un `README.md` qui ne figure pas encore dans le diff. Il doit couvrir le lancement local, les variables, l'URL d'aperçu et les redéploiements à faire avant le 18, le 21 et le 23.

---

## 🏁 Verdict

> ✅ **Prêt à merger** — Aucun problème bloquant.
> ⚠️ **Corrections mineures** — À corriger avant merge.
> ❌ **Corrections majeures requises** — Ne pas merger en l'état.

**⚠️ Corrections mineures**

Le code est sain et la partie sensible, que la suite ne puisse pas se lire avant l'heure, est bien protégée et testée. Rien ne bloque le merge technique pour mettre la case 1 en ligne. Avant d'envoyer le lien à Marie, deux points comptent vraiment : l'état de la veille gardé par un onglet resté ouvert, qu'un `refresh()` au retour sur la page règle, et le rendu mobile (étape 25), si elle ouvre le lien sur son téléphone. Les autres avertissements (contraste du bon utilisé, alt de la photo, double clic, commentaires, placement de `RevealPhoto`) se corrigent en quelques minutes dans le même lot.
