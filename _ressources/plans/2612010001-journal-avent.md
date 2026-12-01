# Le Petit Journal de l'Avent — application Nuxt (MVP puis types restants)

## Summary of intent

Un calendrier de l'Avent web, privé, pour Marie : un lien difficile à deviner, un sapin de 24 cases, une case qui s'ouvre chaque jour du 1er au 24 décembre 2026 à 00:00 heure de Paris, et une page de journal par case (mot, bon, défi, photo, cachette, indice). Le contenu d'une case future ne doit être lisible nulle part côté navigateur (ni HTML, ni JS, ni JSON, ni image), et `todo` / `cachette.cadeau` ne quittent jamais le serveur. Alexis peut tout prévisualiser à une date donnée avec un jeton. « Terminé » ce soir : la case 1 (`bon`) s'ouvre en production sur desktop et sur téléphone, avec le rendu du design system, et les types `note`, `photo`, `defi`, `cachette` et `indice` sont prêts pour les jours suivants. La case 24 (`collector`) vient dans un second temps, avant le 23.

## Related context

- **Goal / issue :** brief d'Alexis + design system « Journal de l'Avent » (artifact claude.ai `4TKH9v9GTgm6uqcPvuc1VU` : `project/README.md` section « Brief pour Claude Code », `tokens.json`, `components/bundle.css`, previews `PageSapin`, `PageCaseOuverte`, `PageMobile` et README des composants). Décisions de cadrage actées le 30/11 avec Claire (voir plus bas).
- **Branch :** `feature/journal-avent`
- **Rules pertinentes :**
  - [`f-a11y-markup`](../../.claude/rules/f-a11y-markup.md) : s'applique aux `.vue` (texte en balise, `<button>` pour les actions, `ul[role=list]`, focus visible, `dialog`, nom accessible, `_blank` annoncé).
  - [`f-code-comments`](../../.claude/rules/f-code-comments.md) : docblock sur les utils serveur et composables, rien sur les templates et le SCSS simple.
  - [`f-rscss`](../../.claude/rules/f-rscss.md) : pour le SCSS **écrit dans ce projet** (mise en page, colonne de droite, modale). Le CSS du design system garde ses classes `ga-*` telles quelles (voir Step 3).
  - [`f-scss-typography-mixins`](../../.claude/rules/f-scss-typography-mixins.md) : aucune propriété typo écrite à la main dans le nouveau SCSS, tout passe par `_typography-mixins.scss` généré depuis `tokens.json`.
  - [`f-scss-variables`](../../.claude/rules/f-scss-variables.md), [`f-scss-no-reset-redeclaration`](../../.claude/rules/f-scss-no-reset-redeclaration.md), [`f-scss-spacing-rounding`](../../.claude/rules/f-scss-spacing-rounding.md) : sur le nouveau SCSS. Les espacements viennent des tokens (`--space-*`) quand ils existent.
  - [`f-no-session-link`](../../.claude/rules/f-no-session-link.md) : aucun lien de session dans les commits et la PR.
  - [`f-release-strategy`](../../.claude/rules/f-release-strategy.md) : **écart acté** le 01/12 : intégration Git de Vercel, `main` = prod, sans tags.
  - Non applicables (chemins WordPress / PHP) : `f-acf-json-naming`, `f-component-single-root` (principe repris : une racine par composant Vue), `f-php-*`.
- **Code existant réutilisé (cf. `f-plan` Step 1.7) :** le repo ne contient que `content/`. Par comportement :
  - styles des composants (cases, sapin, page de journal, ticket, polaroid, toast, stickers) : **réutilisé** tel quel depuis `bundle.css` du design system ;
  - tokens CSS : **réutilisé**, transcrits de `tokens.json` ;
  - SVG (nœud, gland, cerises, citron, orchidée) : **réutilisé**, copiés des previews `Masthead`, `Ornements`, `RevealPhoto` ;
  - mixins `focusRing` / `srOnly` : **réutilisé** de `~/workspace/perso/cine-calendar/app/assets/styles/_a11y.scss` ;
  - `vercel.json` (`regions: ["fra1"]`) : **réutilisé** de cine-calendar ;
  - tests de règles pures : **réutilisé**, même approche que `cine-calendar/scripts/test-seances-rules.mjs` (Node sans framework, code 1 au premier échec), ici via `node --test` ;
  - verrou par date, assainissement du contenu, route média, garde-fou de build, modale, stockage local : **neuf** (rien d'équivalent dans les projets voisins).
- **Skills mobilisées (cf. `f-plan` Step 1.5) :** `f-a11y` (Step 14) → `f-visual-test` (Steps 18 et 26) → `f-commit` (Steps 19 et 28) → `f-pr` (Step 29). Examinées et **non rattachées**, car elles ciblent le FCINQ Starter v5 WordPress (`app/wp-content/themes/…`, PHP, `npm run create:component`) et produiraient la mauvaise structure dans un projet Nuxt : `f-figma-to-scss`, `f-manage-component`, `f-use-js-component`, `f-typography-mixins`, `f-use-mediaquery`, `f-use-wrapper`, `f-use-grid`, `f-use-flex`, `f-use-svg`. Leurs principes sont repris via les rules ci-dessus (typo par mixins, un seul bloc `@media` par breakpoint en fin de fichier). `f-deploy` n'est pas rattachée : elle pose des tags `vX.Y.Z`, et la mise en prod passe par le merge sur `main` (Vercel Git).

### Décisions de cadrage (actées le 30/11)

- Nuxt (4.7, dernière version) sur Vercel, sans base de données ni compte. Clonage des sous-modules : `.fcinq` n'est pas nécessaire au build.
- Desktop d'abord, mobile ensuite.
- URL `/marie-<slug ≥ 16 caractères>`, slug en variable d'environnement. Les routes API exigent aussi le slug. Pas de code secret.
- Médias dans `content/media/`, servis par une route qui vérifie la date, jamais dans `public/`. Les chemins `/media/NN.jpg` de `days.json` sont des clés.
- Garde-fou « À COMPLÉTER » : ignore `todo` et `cachette.cadeau`, ne scanne que les champs envoyés au navigateur et vérifie que le média existe. Échec de build seulement pour une case ouverte à la date du build, avertissement sinon. À l'exécution, une case incomplète est servie dégradée (23 sans polaroid, 21 sans bouton).
- Cases ouvertes et bons utilisés en `localStorage`, non synchronisés entre appareils. Cadeaux au pied du sapin : 8, 16, 23.
- `video` jamais implémenté (aucune case n'en déclare). `collector` plus tard.

### Décisions de validation du plan (actées le 01/12)

- Bloc J-x : « J-x avant notre Noël à nous » jusqu'au 18, puis « J-x avant Noël » du 19 au 24.
- Mise en prod : intégration Git de Vercel, `main` = prod, previews de branche protégées, sans tags.
- Polaroid au format de la photo (paysage 4:3, façon Instax Wide) au lieu du 4:5 portrait.
- Légende de la case 2 corrigée par Alexis : « Aubervilliers, 26 janvier 2026 ✦ ».

## Proposed implementation flow

```mermaid
flowchart TD
  S0[0 Branche] --> A[1-3 Socle Nuxt, tokens, bundle.css, ornements]
  A --> B[4-9 Serveur : date Paris, assainissement, API, tests, garde-fous build]
  B --> C[10-17 Front desktop : page, en-tête, sapin, toast, modale, note, bon, colonne]
  C --> D[18-20 Vérif + commits + 1er déploiement Vercel : la case 1 en ligne]
  D --> E[21-24 Types photo, cachette, indice, lien + photos allégées]
  E --> F[25-26 Mobile < 600px + vérif]
  F --> G[27-29 Aperçu SMS, commits, PR, prod]
  G -.avant le 23.-> H[Hors lot : collector case 24]
```

## Implementation steps

### Step 0 — Branche

- [x] **Todo :** Créer la branche `feature/journal-avent` depuis `main`.
- **Files :** aucun
- **Réutilise :** rien
- **Acceptance :** `git branch --show-current` = `feature/journal-avent`.

### Step 0b — Légende de la case 2

- [x] **Todo :** Remplacer « 31 octobre 2026 » par « 26 janvier 2026 » dans la légende de la case 2, à la demande d'Alexis. Aucun autre texte ne change.
- **Files :** `content/days.json` (modify)
- **Réutilise :** rien
- **Acceptance :** `caption` de la case 2 = « Aubervilliers, 26 janvier 2026 ✦ », et le diff ne touche qu'une ligne.

### Phase A — Socle

### Step 1 — Initialiser Nuxt 4 et la configuration

- [x] **Todo :** Initialiser une app Nuxt 4.7 (npm) avec `sass` en dépendance de dev, les scripts `dev`, `build`, `preview`, `test`, `check:content`, et la configuration : `runtimeConfig.secretSlug` / `previewToken` (serveur seulement, surchargés par `NUXT_SECRET_SLUG` / `NUXT_PREVIEW_TOKEN`), `app.head` (`lang="fr"`, titre, `robots: noindex, nofollow`, preconnect + feuille Google Fonts Fraunces / DM Sans / Caveat), `nitro.serverAssets` pour `content/media`, en-tête `X-Robots-Tag: noindex` sur toutes les routes.
- **Files :** `package.json`, `nuxt.config.ts`, `tsconfig.json`, `app/app.vue`, `vercel.json` (create), `.env.example` (create), `.gitignore` (modify si besoin)
- **Réutilise :** `vercel.json` et l'organisation `app/` + `server/` de cine-calendar.
- **Acceptance :** `npm run dev` répond sur `localhost:3000`, `npm run build` passe, aucun secret dans le code ni dans `.env.example` (valeurs vides).

### Step 2 — Tokens, typographie et base

- [x] **Todo :** Transcrire `tokens.json` en variables CSS sur `:root` (couleurs, `--font-display|sans|main`, espacements, rayons, ombres, motifs, `--cerise: var(--houx)`), écrire `_typography-mixins.scss` (masthead, headline, title, door-number, kicker, body, small, note, note-sm), `_a11y.scss` (focusRing, srOnly) et une base minimale (fond `creme`, texte `encre`, `box-sizing`, marges nulles sur titres, paragraphes et figures, `.sr-only`).
- **Files :** `app/assets/styles/tokens.css`, `app/assets/styles/_typography-mixins.scss`, `app/assets/styles/_a11y.scss`, `app/assets/styles/base.scss` (create), `nuxt.config.ts` (modify : `css` + `additionalData` pour les mixins)
- **Réutilise :** `tokens.json` du design system ; `_a11y.scss` de cine-calendar.
- **Rules :** `f-scss-typography-mixins`, `f-scss-variables`, `f-scss-no-reset-redeclaration`, `f-code-comments`.
- **Acceptance :** une page de test affiche les trois polices et les couleurs exactes des tokens. `additionalData` n'injecte que des mixins et variables (aucune règle CSS dupliquée).

### Step 3 — CSS du design system

- [x] **Todo :** Copier `bundle.css` tel quel dans le projet, sans sa ligne `@import` des polices (déjà chargées par le `<head>`), et le charger globalement après les tokens.
- **Files :** `app/assets/styles/vendor/ga-bundle.css` (create), `nuxt.config.ts` (modify)
- **Réutilise :** `project/components/bundle.css` du design system, sans modification de sélecteur. Les classes `ga-*` (BEM) restent telles quelles : les réécrire en RSCSS coûterait du temps et éloignerait le rendu de la maquette.
- **Rules :** `f-rscss` ne s'applique pas à ce fichier vendu (CSS du design system), seulement au SCSS écrit dans le projet.
- **Acceptance :** le diff avec le fichier source se limite à la ligne `@import` supprimée.

### Step 4 — Ornements SVG

- [x] **Todo :** Créer un composant Vue par ornement (nœud houx / sapin, gland, stickers cerises, citron, orchidée), avec le SVG exact des previews, `aria-hidden="true"` et `focusable="false"`.
- **Files :** `app/components/orn/OrnBow.vue`, `OrnAcorn.vue`, `OrnCerises.vue`, `OrnCitron.vue`, `OrnOrchidee.vue` (create)
- **Réutilise :** SVG des previews `Masthead`, `Ornements`, `RevealPhoto`, `PageSapin`.
- **Rules :** `f-a11y-markup`.
- **Acceptance :** chaque ornement rendu à côté de sa preview est identique.

### Phase B — Serveur (verrou par date)

### Step 5 — Règles de date et d'aperçu

- [x] **Todo :** Écrire les fonctions pures de date : jour courant à Paris (`Intl` avec `Europe/Paris`), case ouverte ou non (`N` ouverte à partir du `annee-12-N` 00:00 Paris, et toutes après le 24), dodos avant Noël, J-x, et la résolution de la « date effective » d'une requête : `?preview=<jeton>&date=AAAA-MM-JJ` n'est pris en compte que si le jeton est valide (comparaison à temps constant), sinon la date réelle s'applique et le paramètre est ignoré.
- **Files :** `server/utils/calendar.ts` (create)
- **Réutilise :** rien d'équivalent.
- **Rules :** `f-code-comments` (docblock + une ligne par fonction publique non évidente).
- **Acceptance :** couvert par les tests du Step 7.

### Step 6 — Contenu servi au navigateur

- [x] **Todo :** Charger `content/days.json` côté serveur uniquement et écrire `publicDay(n, ctx)` : supprime `cachette.cadeau` toujours et `todo` hors aperçu, remplace tout champ visible contenant « À COMPLÉTER » par `null` (case 23 sans légende, case 21 sans lien), remplace `media` par l'URL de la route média seulement si le fichier existe, et `calendarSummary(ctx)` : date effective, case du jour, numéros ouverts, et pour les seules cases ouvertes `{day, type, headline}` (« À la une », « Mon carnet »), dodos, J-x, `destinataire`, `smsVers`, indicateur d'aperçu.
- **Files :** `server/utils/content.ts` (create)
- **Réutilise :** rien d'équivalent.
- **Rules :** `f-code-comments`.
- **Acceptance :** couvert par les tests du Step 7. Aucun import de `content/` hors de `server/`.

### Step 7 — Tests des règles pures

- [x] **Todo :** Écrire les tests `node --test` et le script `npm test` : frontière de minuit (`2026-11-30T22:59:59Z` → aucune case, `23:00:00Z` → case 1), date d'aperçu ignorée sans jeton ou avec un mauvais jeton, `cadeau` jamais présent, `todo` présent seulement en aperçu, cases 21 et 23 dégradées, case future refusée, résumé sans aucun titre de case future.
- **Files :** `tests/calendar.test.ts`, `tests/content.test.ts` (create), `package.json` (modify)
- **Réutilise :** approche de `cine-calendar/scripts/test-seances-rules.mjs`.
- **Acceptance :** `npm test` passe, et échoue si on casse volontairement la règle de minuit.

### Step 8 — Routes API

- [x] **Todo :** Créer `GET /api/[slug]/calendar`, `GET /api/[slug]/day/[n]` et `GET /api/[slug]/media/[n]` : mauvais slug → 404 identique à une route inexistante, case future → 403 sans contenu, sinon le JSON de `publicDay` / `calendarSummary` ou l'image (type MIME, `Cache-Control: private`). JSON en `no-store` pour ne jamais servir une réponse de la veille. Les paramètres `preview` et `date` sont acceptés sur les trois routes.
- **Files :** `server/api/[slug]/calendar.get.ts`, `server/api/[slug]/day/[n].get.ts`, `server/api/[slug]/media/[n].get.ts` (create)
- **Réutilise :** `server/utils/calendar.ts`, `server/utils/content.ts`.
- **Acceptance :** matrice `curl` en local : mauvais slug 404 ; `day/2` le 1er → 403 ; `day/1` → JSON sans `todo` ni `cadeau` ; `media/7` le 1er → 403 ; avec `preview` valide et `date=2026-12-07` → 200 ; avec un mauvais jeton → 403.

### Step 9 — Garde-fous de build

- [x] **Todo :** Écrire `scripts/check-content.mjs` lancé en `prebuild` (schéma : 24 cases numérotées 1 à 24, types connus, `video` refusé, `voucher` pour `bon` / `defi` / `collector`, `cachette.indice` pour `cachette` ; « À COMPLÉTER » ou média manquant dans une case ouverte à la date du build → échec, dans une case future → avertissement) et `scripts/check-leaks.mjs` lancé en `postbuild`, qui cherche dans la sortie client (`.output/public` ou `.vercel/output/static`) des chaînes témoins (titre de la case 24, textes des `cadeau`, « À COMPLÉTER ») et échoue s'il en trouve une.
- **Files :** `scripts/check-content.mjs`, `scripts/check-leaks.mjs` (create), `package.json` (modify)
- **Réutilise :** rien d'équivalent.
- **Note d'implémentation :** les deux contrôles sont enchaînés dans le script `build` (`check-content && nuxt build && check-leaks`) plutôt qu'en `prebuild` / `postbuild`, pour qu'ils tournent quelle que soit la façon dont Vercel lance le build.
- **Acceptance :** `npm run build` passe aujourd'hui ; il échoue si on lance le contrôle avec une date de build fictive au 23/12 (photo 23 absente) ; le contrôle de fuite échoue si on importe volontairement `days.json` dans un composant.

### Phase C — Front desktop (MVP : la case 1)

### Step 10 — Page, état et stockage local

- [x] **Todo :** Créer la page `app/pages/[slug].vue` (rendu serveur, 404 fatal si l'API répond 404, mise en page desktop 1100 px : sapin à gauche, colonne de 340 px à droite, pied de page), le composable `useCalendar` (appel de `calendar` avec `preview` / `date` repris de l'URL) et `useJournalStorage` (cases ouvertes et bons utilisés, lus après le montage, `try/catch`, clés séparées en aperçu pour ne pas mélanger avec un vrai parcours), un bandeau « Aperçu au 14 décembre » visible seulement en aperçu, et une page d'erreur sobre.
- **Files :** `app/pages/[slug].vue`, `app/composables/useCalendar.ts`, `app/composables/useJournalStorage.ts`, `app/error.vue` (create)
- **Réutilise :** routes API du Step 8 ; mise en page `.desk` / `.cols` de `PageSapin`.
- **Rules :** `f-a11y-markup` (un seul `h1`, `main` unique), `f-rscss`, `f-code-comments` (composables).
- **Acceptance :** `/marie-<slug>` affiche la page, toute autre URL affiche la 404, et le HTML source ne contient aucun titre de case future.

### Step 11 — En-tête

- [x] **Todo :** Créer `JournalMasthead` : bandeau vichy, ligne de méta (`N° 1`, date longue en français, « Édition pour Marie »), nœud, titre, sous-titre « plus que N dodos avant Noël ✦ » avec cerises et citron, double filet.
- **Files :** `app/components/JournalMasthead.vue` (create)
- **Réutilise :** markup de `Masthead` / `PageSapin`, classes `ga-mast*`.
- **Rules :** `f-a11y-markup`.
- **Acceptance :** capture identique à l'en-tête de `PageSapin` à date égale.

### Step 12 — Case et sapin

- [x] **Todo :** Créer `AdventDoor` (`<button>`, états `locked` / `today` avec nœud et halo / `available` = style du jour sans nœud ni halo / `open` avec coche, formes `star` (24) et `gift` (8, 16, 23) qui gardent leur forme et prennent halo ou coche selon l'état, `aria-label` du brief) et `SapinGrid` (ordre fixe 24 · 11 3 · 17 7 20 · 5 22 13 1 · 19 9 14 2 21 · 6 15 10 18 4 12 · cadeaux 8 23 16, rangées en `ul[role=list]`, cases de 74 px).
- **Files :** `app/components/AdventDoor.vue`, `app/components/SapinGrid.vue` (create)
- **Réutilise :** classes `ga-door*` et `ga-sapin*` du bundle, ordre de `SapinGrid/README.md`.
- **Rules :** `f-a11y-markup`.
- **Acceptance :** en aperçu au 7/12 avec les cases 1 à 6 marquées ouvertes, le sapin est identique à `PageSapin`.

### Step 13 — Toast « pas encore »

- [x] **Todo :** Créer `LockedToast` (`role="status"`, bas de l'écran, 3 s, gland, « Patience, petite curieuse · la case 14 s'ouvre le 14 décembre »), affiché au clic sur une case future.
- **Files :** `app/components/LockedToast.vue` (create)
- **Réutilise :** classe `ga-toast` du bundle, texte de `LockedToast/README.md`.
- **Rules :** `f-a11y-markup`.
- **Acceptance :** le message est annoncé par VoiceOver et disparaît après 3 s. Aucun appel réseau pour une case future.

### Step 14 — Page de journal en modale

- [x] **Todo :** Créer `JournalPage` dans un `<dialog>` ouvert en `showModal()` sur voile `voile` : bascule `rotateY` de la case en 400 ms puis ouverture (ignorée avec `prefers-reduced-motion`), appel de `day/[n]`, état de chargement et d'erreur, washi, tampon daté, surtitre, titre, slot de contenu, pied « À demain, même heure ✦ » avec « Case précédente » (dernière case ouverte avant celle-ci) et « Retour au sapin ». Échap et le bouton ferment, le focus revient sur la case, la case passe à `open`. En aperçu, la liste `todo` s'affiche sous le contenu.
- **Files :** `app/components/JournalPage.vue` (create)
- **Réutilise :** classes `ga-page`, `ga-washi`, `ga-stamp`, `ga-btn`, `ga-veil` ; mise en page `.wide` de `PageCaseOuverte`.
- **Skill :** `f-a11y` (dialog, focus piégé et rendu, Échap, animation et `prefers-reduced-motion`).
- **Rules :** `f-a11y-markup`, `f-rscss`.
- **Acceptance :** parcours clavier complet (Tab jusqu'à la case, Entrée, Tab reste dans la modale, Échap, focus de retour sur la case) ; capture conforme à `PageCaseOuverte`.

### Step 15 — Contenu `note`

- [x] **Todo :** Créer `RevealNote` : texte en manuscrit (`ga-note`) et signature (`ga-note__sign`). Au-delà d'environ 220 caractères, le texte passe en `body` comme le prévoit le README du composant. Utilisé par `note` et, plus tard, `indice`.
- **Files :** `app/components/reveal/RevealNote.vue` (create)
- **Réutilise :** classes `ga-note*`.
- **Rules :** `f-a11y-markup`.
- **Acceptance :** les cases 9 et 17 en aperçu sont lisibles sans débordement.

### Step 16 — Contenu `bon` et `defi`

- [x] **Todo :** Créer `VoucherTicket` : texte de la case, puis le ticket (talon « BON POUR » ou « DÉFI », surtitre, titre, détails, « Valable jusqu'au 31 décembre 2026 »), bouton « Je l'utilise » (bon) ou « Défi relevé » (défi) qui ouvre `sms:<smsVers>?&body=…` pré-rempli et passe le ticket en `--used`, mémorisé en local.
- **Files :** `app/components/reveal/VoucherTicket.vue` (create)
- **Réutilise :** classes `ga-ticket*`, `useJournalStorage`.
- **Rules :** `f-a11y-markup`.
- **Acceptance :** la case 1 s'ouvre avec son bon ; sur iPhone et Android, le bouton ouvre Messages avec le numéro et le texte ; le bon reste « Utilisé ✦ » après rechargement.

### Step 17 — Colonne de droite et pied de page

- [x] **Todo :** Créer `UneDuJour` (case du jour : surtitre, titre, « Ta case du jour t'attend sur le sapin », bouton « Ouvrir la case N » ; variantes avant le 1er et après le 24), `MonCarnet` (cases déjà ouvertes avec numéro, titre et étiquette Mot, Bon, Défi, Photo, Cachette, Indice ; un clic rouvre la case), `CompteRebours` (bloc J-x : « avant notre Noël à nous » jusqu'au 18, « avant Noël » du 19 au 24, masqué après le 24) et `JournalFooter` (« Imprimé avec amour par Alexis · Édition limitée à 1 exemplaire », glands).
- **Files :** `app/components/UneDuJour.vue`, `app/components/MonCarnet.vue`, `app/components/CompteRebours.vue`, `app/components/JournalFooter.vue` (create)
- **Réutilise :** styles `.une`, `.carnet`, `.jj`, `.foot` de `PageSapin`, réécrits en SCSS RSCSS avec les mixins typo.
- **Rules :** `f-a11y-markup` (`ol` du carnet, chaque entrée est un `<button>`), `f-rscss`, `f-scss-typography-mixins`.
- **Acceptance :** capture au 7/12 conforme à la colonne de `PageSapin`, avec les vrais titres de `days.json`.

### Phase D — Premier déploiement : la case 1 en ligne

### Step 18 — Vérification visuelle et a11y desktop

- [x] **Todo :** Capturer la page en aperçu aux dates 01/12 et 07/12 (sapin seul, puis modale de la case 1 ouverte) en 1440 et 1024, avec audit axe, et corriger les écarts avec les maquettes.
- **Files :** aucun dans le projet (captures dans `_ressources/screenshots/`, ignoré par git)
- **Réutilise :** script `f-visual-test`, lancé depuis une copie dans le scratchpad avec `chromium.launch({channel: 'chrome', headless: true})` : le script de la skill appelle `chromium.launch()` sans `channel`, ce qui échoue sur ce poste, et `npx playwright install` est exclu.
- **Skill :** `f-visual-test`
- **Acceptance :** zéro violation axe, captures validées par comparaison avec `PageSapin` et `PageCaseOuverte`.
- **Note d'implémentation :** corrections faites pendant la vérification : lien d'évitement « Aller au sapin », piège de focus Tab / Maj+Tab dans la modale (le `<dialog>` natif laisse sortir vers le navigateur), étiquettes et message vide du carnet en `sapin` (`sapin-clair` sur `creme-deep` = 4,20:1), numéros du carnet en `creme` (`or` sur `sapin` en 14 px = 4,03:1), tampon « Utilisé » déplacé en bas du ticket. Un script d'interactions headless (scratchpad) couvre en plus 22 vérifications clavier, modale, toast et bon.

### Step 19 — Commits du MVP

- [ ] **Todo :** Committer le socle, le serveur et le front du MVP en commits atomiques Conventional Commits, puis pousser la branche.
- **Files :** tout le lot
- **Skill :** `f-commit`
- **Rules :** `f-no-session-link`.
- **Acceptance :** `git status` propre, branche poussée.

### Step 20 — Projet Vercel et mise en ligne

- [ ] **Todo :** Générer le slug (≥ 16 caractères, `openssl rand`) et le jeton d'aperçu, les transmettre à Alexis sans les écrire dans le repo, et lui faire créer le projet Vercel (import du repo, preset Nuxt, région `fra1`, variables `NUXT_SECRET_SLUG` et `NUXT_PREVIEW_TOKEN`). Mise en ligne de la case 1 : PR du MVP vers `main`, merge, déploiement de prod automatique par Vercel Git, puis matrice `curl` du Step 8 sur l'URL de prod. La branche reste ouverte pour la suite du lot.
- **Files :** `DEPLOY.md` (create : variables, procédure, redéploiements à prévoir avant le 18, le 21 et le 23)
- **Réutilise :** rien.
- **Acceptance :** `https://<projet>.vercel.app/marie-<slug>` ouvre la case 1 ; mauvais slug → 404 ; `day/2` → 403 ; le build Vercel ne bloque pas sur le sous-module `.fcinq`.

### Phase E — Types restants

### Step 21 — Contenu `photo`

- [x] **Todo :** Créer `RevealPhoto` : polaroid penché avec washi, image servie par `media/[n]` (paramètres d'aperçu repris), légende manuscrite, sticker cerises sur un coin ; mise en page média à gauche, texte à droite (`PageCaseOuverte`). Polaroid au format de la photo (paysage 4:3, façon Instax Wide), plus large que les 280 px de la maquette. Sans média (case 23 aujourd'hui), la case s'affiche en simple note.
- **Files :** `app/components/reveal/RevealPhoto.vue` (create), `app/components/JournalPage.vue` (modify : mise en page deux colonnes)
- **Réutilise :** classes `ga-polaroid*`, `OrnCerises`.
- **Rules :** `f-a11y-markup` (`figure` / `figcaption`, `alt` pertinent).
- **Acceptance :** cases 2, 7, 13, 20 en aperçu correctes ; case 23 en aperçu au 23/12 sans image cassée.

### Step 22 — Contenu `cachette`

- [x] **Todo :** Créer `RevealCachette` : texte de la case, puis l'indice mis en valeur (carte papier avec washi, « Indice » en surtitre, l'indice en manuscrit). `cadeau` n'existe pas côté client.
- **Files :** `app/components/reveal/RevealCachette.vue` (create)
- **Réutilise :** classes `ga-washi`, `ga-kicker`, `ga-note`.
- **Rules :** `f-a11y-markup`.
- **Acceptance :** cases 8, 14 et 16 en aperçu ; la réponse réseau ne contient aucun champ `cadeau`.

### Step 23 — Type `indice` et bouton `lien`

- [x] **Todo :** Brancher `indice` sur `RevealNote` (signature de `days.json`), et ajouter sous tout contenu le bouton `lien` : « Écouter » pour Spotify, Deezer ou Apple Music, « Ouvrir » sinon, nouvelle fenêtre annoncée en `sr-only`. Absent si le lien vaut `null` (case 21 tant que la playlist manque).
- **Files :** `app/components/JournalPage.vue` (modify), `app/components/reveal/RevealLink.vue` (create)
- **Réutilise :** `RevealNote`, classe `ga-btn`.
- **Rules :** `f-a11y-markup`.
- **Acceptance :** case 17 en aperçu ; case 21 sans bouton ; avec un lien de test, le bouton s'affiche et s'annonce correctement.

### Step 24 — Photos allégées

- [x] **Todo :** Réduire 07, 13 et 20 (2000 px, 0,6 à 1 Mo) à 1200 px de large en qualité 75 pour viser le plafond de 400 Ko du README ; `02.jpg` (500 × 335, 31 Ko) reste tel quel.
- **Files :** `content/media/07.jpg`, `13.jpg`, `20.jpg` (modify)
- **Réutilise :** `sips` (déjà utilisé pour la conversion HEIC).
- **Acceptance :** chaque fichier ≤ 400 Ko, rendu net dans le polaroid en 2x.

### Phase F — Mobile

### Step 25 — Mise en page < 600 px

- [x] **Todo :** Sous 600 px : règles de `ga-mast--compact` appliquées par media query (le rendu serveur ne connaît pas la largeur), sapin à 46 px avec vichy à 12 px, colonne de droite sous le sapin, modale pleine largeur (`PageMobile`), un seul bloc `@media` par fichier en fin de fichier.
- **Files :** `app/pages/[slug].vue`, `app/components/JournalMasthead.vue`, `SapinGrid.vue`, `JournalPage.vue` (modify)
- **Réutilise :** valeurs de `PageMobile`, `.ga-sapin--mobile`, `.ga-mast--compact`.
- **Rules :** `f-a11y-markup` (rien ne disparaît, reflow à 320 px), `f-rscss`.
- **Acceptance :** aucun défilement horizontal entre 320 et 600 px ; capture 375 conforme à `PageMobile`.

### Step 26 — Vérification responsive

- [x] **Todo :** Repasser les captures en 1440, 1024, 768, 375 et 320 avec audit axe, sapin et modale (bon, note, photo, cachette), et corriger.
- **Files :** aucun dans le projet
- **Réutilise :** même copie du script `f-visual-test` qu'au Step 18.
- **Skill :** `f-visual-test`
- **Acceptance :** zéro violation axe, captures validées.

### Phase G — Finitions et prod

### Step 27 — Aperçu du lien dans Messages

- [ ] **Todo :** Ajouter `og:title` « Le Petit Journal de l'Avent », `og:description` « Édition pour Marie » et une image `og:image` statique dans `public/` (couverture capturée depuis la preview `Cover` du design system), pour que le SMS affiche une jolie vignette. Aucun contenu de case dans l'image.
- **Files :** `public/og.jpg` (create), `nuxt.config.ts` ou `app/pages/[slug].vue` (modify)
- **Réutilise :** preview `Cover` du design system.
- **Acceptance :** l'outil de debug de liens montre la vignette ; l'image ne contient aucun titre de case.

### Step 28 — Commits du lot

- [ ] **Todo :** Committer les types restants, le mobile et les finitions.
- **Files :** tout le lot
- **Skill :** `f-commit`
- **Rules :** `f-no-session-link`.
- **Acceptance :** `git status` propre.

### Step 29 — PR et mise en prod

- [ ] **Todo :** Ouvrir la PR de `feature/journal-avent` vers `main`, la merger (mise en prod automatique par Vercel Git) et repasser la matrice `curl` en prod.
- **Files :** aucun
- **Skill :** `f-pr`
- **Rules :** `f-no-session-link`.
- **Acceptance :** PR ouverte, prod à jour, case du jour ouvrable, case du lendemain en 403.

## Dependencies and ordering

- Step 0 avant tout. Phase A, puis Phase B : le front n'appelle que les routes du Step 8.
- Steps 5 et 6 avant 7 (tests) et 8 (routes). Step 9 après 6, car il réutilise la logique d'assainissement.
- Steps 10 à 17 dans l'ordre : la page porte le stockage local dont dépendent sapin, modale et bon.
- **Point d'arrêt** après le Step 20 : la case 1 est en ligne même si la suite prend du retard.
- Step 24 avant Step 21 si le temps le permet (les captures du polaroid se font alors sur les fichiers définitifs).
- Skills : `f-a11y` (14) → `f-visual-test` (18) → `f-commit` (19) → `f-visual-test` (26) → `f-commit` (28) → `f-pr` (29).

## Risks and unknowns

| Risk / unknown | Mitigation |
|----------------|------------|
| Un composant client importe `days.json` et embarque toute la suite dans le JS | Import limité à `server/` + contrôle de fuite au `postbuild` (Step 9) qui fait échouer le build |
| Résolution du chemin `nitro.serverAssets` (relatif au dossier `server/`) et lecture binaire des JPEG sur Vercel | Vérifier `media/7` en aperçu sur le premier déploiement (Step 20) avant d'ajouter les photos (Step 21) |
| Le sous-module privé `.fcinq` (URL SSH `github.com-fcinq`) bloque le clonage Vercel | Vercel continue normalement avec un avertissement si un sous-module échoue ; à vérifier dans les logs du Step 20, sinon désactiver le clonage des sous-modules dans le projet Vercel |
| Les déploiements de preview Vercel sont protégés par authentification : Marie ne peut pas y accéder | Le lien envoyé à Marie est toujours celui de prod |
| Une réponse JSON mise en cache sert la case de la veille ou la suite | `Cache-Control: no-store` sur les JSON, pas de `routeRules` ISR / SWR |
| Contenu incomplet le jour J (18 : lettre, 21 : playlist, 23 : photo) sans redéploiement | Rendu dégradé à l'exécution (Step 6) + garde-fou au build (Step 9) + rappel dans `DEPLOY.md` |
| `02.jpg` ne fait que 500 × 335 px : flou en 2x dans le polaroid | Signalé à Alexis ; remplacer si une meilleure version existe |
| Le script `f-visual-test` lance Chromium sans `channel` et échoue sur ce poste | Copie du script dans le scratchpad avec `channel: 'chrome'`, jamais `npx playwright install` ni fenêtre visible |
| Sur desktop, le lien `sms:` ne fait rien ou ouvre Messages sur Mac | Accepté : le bon passe quand même en « Utilisé » ; le texte du bon reste lisible |
| Hydratation : l'état « ouverte » vient du `localStorage`, inconnu au rendu serveur | Lecture après montage : les cases ouvertes passent au vert juste après l'affichage (léger flash accepté) |

## Handoff to implementation

- **Plan file :** `_ressources/plans/2612010001-journal-avent.md`
- **First todo :** Step 0 — Branche
- **Out of scope :**
  - type `collector` (case 24), à faire avant le 23 ;
  - type `video` ;
  - écriture des contenus manquants : lettre du 18, playlist du 21, photo et légende du 23 ;
  - nettoyage des `todo` déjà faits dans `days.json` (cases 2, 7, 13, 20) ;
  - synchronisation entre appareils ;
  - code secret.

**Next action :** Work implementation steps in order, checking off each `- [ ]` as completed.
