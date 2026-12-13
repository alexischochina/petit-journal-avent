# Le Petit Journal de l'Avent

Calendrier de l'Avent web, privé, pour Marie : un sapin de 24 cases, une case qui s'ouvre chaque jour du 1er au 24 décembre 2026 à 00:00 heure de Paris. Nuxt 4, déployé sur Vercel, sans base de données.

## Lancer en local

```bash
nvm use            # Node 24 (.nvmrc) : Nuxt 4.7 refuse Node 22.18
npm install
cp .env.example .env   # puis renseigner les deux valeurs
npm run dev
```

La page est servie sur `http://localhost:3000/marie-<NUXT_SECRET_SLUG>`. Toute autre URL, `/` comprise, répond 404.

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `NUXT_SECRET_SLUG` | Partie aléatoire de l'URL (`/marie-<slug>`). Vide : tout est fermé. |
| `NUXT_PREVIEW_TOKEN` | Jeton du mode aperçu. Vide : aperçu désactivé. |

À renseigner aussi dans Vercel (Production et Preview). Ne jamais les committer.

## Mode aperçu

`/marie-<slug>?preview=<jeton>&date=2026-12-14` affiche le calendrier tel qu'il sera ce jour-là ; `date=2026-12-24` ouvre toutes les cases. En aperçu, les pense-bêtes (`todo`) s'affichent sous chaque case et les cases ouvertes sont mémorisées à part.

## Contenu

- `content/days.json` : les 24 cases. Types : `note`, `photo`, `bon`, `defi`, `cachette`, `indice`, `collector` (`video` n'est pas pris en charge). La case `collector` (24) affiche en plus le sommaire des éditions précédentes. Champ optionnel `liste` (`{titre, items}`) : une liste sur feuille de cahier sous le texte (case 14).
- `content/media/` : les photos, servies par `/api/<slug>/media/<n>` seulement une fois la case ouverte. Jamais dans `public/`.
- `todo` et `cachette.cadeau` ne partent jamais au navigateur ; un champ visible qui contient encore « À COMPLÉTER » est masqué.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Contrôle du contenu, build, puis contrôle de fuite |
| `npm test` | Tests des règles de date et du filtrage du contenu |
| `npm run check:content` | Contrôle seul (`CHECK_DATE=2026-12-23` pour simuler une date) |

Le build échoue si une case déjà ouverte contient encore « À COMPLÉTER » ou si sa photo manque, et si un texte de case se retrouve dans les fichiers envoyés au navigateur.

## Déploiement

Vercel, intégration Git : `main` part en production à chaque merge. Région `fra1` (`vercel.json`). Le sous-module `.fcinq` ne sert qu'aux outils Claude, pas au build.

À redéployer après avoir complété `days.json` :

- avant le **18** : la lettre des 1 an (case 18) ;
- avant le **21** : le lien de la playlist (case 21) ;
- avant le **23** : la photo `content/media/23.jpg` et sa légende (case 23).

## Reste à faire

- Vignette de partage du lien dans Messages (`og:image`).
