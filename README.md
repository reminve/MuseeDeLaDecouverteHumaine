# Musée de la Découverte Humaine

Musée interactif conçu pour la Nuit de l'Info 2026. Parcourez les grandes découvertes
par décennie grâce à une galerie horizontale pilotée à la molette et à un ascenseur
entre les époques.

## Lancer le musée

Docker est le mode de lancement recommandé :

```sh
docker compose up --build
```

Le musée est servi sur `http://localhost:5173`. Pour vérifier l'image de production :

```sh
docker compose --profile prod up --build app-prod
```

L'image de production est disponible sur `http://localhost:8080`. Nginx redirige les
routes de l'application vers son point d'entrée, notamment `/musee/decathlon`.

Sans Docker, le serveur de développement peut être lancé avec `npm install` puis
`npm run dev`.

## Liens

- **Site déployé :** _à compléter une fois le site hébergé_ (la page Decathlon est à `/musee/decathlon`)
- **Code source :** [reminve/MuseeDeLaDecouverteHumaine](https://github.com/reminve/MuseeDeLaDecouverteHumaine)

## Parcours et fonctionnalités

- **Accueil :** une fausse conversation avec une IA qui « bugue » et ouvre l'ascenseur du musée.
- **Musée chronologique :** quatre étages chargés depuis `src/data/discoveries.json`
  (2006–2015 Connexion et Internet, 2016–2025 Nouvelle conquête spatiale, 2027–2035 Ère de
  l'IA, 2036–2046 Conquête du système solaire). Chaque œuvre ouvre un quiz puis une fiche.
  Faites défiler horizontalement ; aux extrémités, la molette déclenche l'ascenseur.
- **Étage spécial Decathlon 2026 :** accessible en sélectionnant 2026 ou directement à
  [`/musee/decathlon`](http://localhost:5173/musee/decathlon) (voir ci-dessous).
- **Étage mystère :** au-delà de 2046, l'ascenseur mène à une vraie page 404 qui se
  transforme en casse-briques ; le gagner affiche le message de fin.
- **Femri :** le guide accompagne les visiteurs, réagit aux réponses (anecdotes en cas
  d'erreur, félicitations parfois) selon le niveau d'intrusion choisi, mémorisé dans le
  navigateur.

## Défi CGI : le défi de Femri

Les bonnes réponses aux quiz rapportent des points. En fin d'étage, Femri propose de les jouer
(on peut refuser) : trois questions plus difficiles sur les découvertes de l'étage, avec une
mise choisie avant chacune et toujours doublée en cas de bonne réponse. À la fin de la visite,
le score donne un rang : Bronze, Argent, Or ou Platine. Aucun argent réel.

Guide pour le jury : [CASINO.md](CASINO.md).

## Défi Decathlon : la description produit caméléon

Six produits sont exposés ; les deux produits du défi ont chacun une fiche dédiée, construite
à partir des JSON fournis (`chaussettes.json`, `velo.json`, champs utiles repris dans
`src/data/decathlonSmart.ts`).

**Niveau 1 · interface à géométrie variable**

- *Chaussettes Artengo RS 100* (achat rapide, ludique) : pastilles de pointure qui donnent
  directement le lot (35/38, 39/42, 43/46), choix de couleur avec stock par magasin, sélecteur
  de nombre de lots (paires, total, prix à la paire), jauge de résistance (intensité prévue par
  Decathlon comparée au rythme de jeu), entretien avec pictogrammes.
- *Gravel Van Rysel GRVL AF* (achat réfléchi, technique) : la fiche s'ouvre en mode « Je
  connais », calcule la taille de cadre à partir de la taille du cycliste avec le tableau de
  géométrie (cintre, potence, manivelles, poids), vérifie la charge maximale de 110 kg,
  regroupe les composants par organe, indique le stock par taille et propose un créneau d'essai
  en atelier. **Les créneaux sont simulés** (aucune API de réservation publique) et le
  signalent clairement ; le stock vient de l'instantané du 16/11/2026.

**Niveau 2 · créativité UX**

- Guide des tailles intelligent : pointure → lot ; taille du cycliste → cadre, avec la règle
  Decathlon « entre deux tailles, prendre la plus petite ».
- Mise en situation : sport et rythme de jeu (chaussettes) ; type de sortie et poids
  (gravel), qui donnent une pression de pneus repère dans la plage constructeur.
- Accessoires contextuels qui changent avec ces choix (références tubeless, stickers de
  protection, sacoches sur les inserts de fourche, filet de lavage…).
- Seconde vie : garantie, pièces détachées, notice, entretien, reprise d'occasion pour le
  vélo ; durabilité, collecte textile et impact carbone (kg CO₂e) pour les chaussettes.

**Niveau 3 · accessibilité**

- Navigation au clavier : cadres et frise en boutons, focus placé sur le titre de la fiche à
  l'ouverture, piégé dans la fiche (Tab / Maj+Tab), rendu au cadre à la fermeture, Échap pour
  fermer.
- Sémantique : `role="dialog"`, `aria-modal`, `fieldset`/`legend`, tableau avec `caption` et
  en-têtes, `aria-pressed` sur les choix, résultats annoncés via `role="status"`.
- Confort de lecture en tête de fiche : lecture épurée, contraste renforcé (fiche comprise),
  police lisible (remplace la police pixel), trois tailles de texte, synthèse vocale
  (`speechSynthesis`, en français).
- Le niveau 4 (IA contextuelle) n'est pas traité.

## Choix techniques

- **React 19 + Vite + TypeScript**, sans bibliothèque d'interface : le décor des étages
  (fenêtres, bancs, enseignes) est entièrement en CSS, les images sont des PNG à palette
  réduite pour garder un style pixel homogène.
- **Navigation maison** (`history.pushState`) : trois routes seulement (`/`, `/musee`,
  `/musee/decathlon`) ; toute autre adresse mène à la 404 jouable.
- **Contenu dans des données** : les découvertes, questions, anecdotes de Femri et crédits
  d'images sont dans `discoveries.json` (champs traduisibles) ; changer de set de découvertes
  ne demande pas de toucher au code.
- **Pas de backend** : tout est statique, servi par Nginx dans l'image Docker de production.
- **Images** : illustrations Wikimedia Commons sous licence libre (crédit affiché dans
  chaque fiche), photos produits Decathlon utilisées avec l'accord du partenaire.

## Usage de l'IA

L'équipe a utilisé **Claude** (Claude Code, Anthropic) comme assistant de développement,
principalement pour :

- **l'accessibilité** : gestion du focus dans la fiche produit, navigation au clavier,
  sémantique ARIA, modes de lecture (contraste, police lisible, tailles de texte) ;
- **le design de la fenêtre de fiche produit** : mise en page des fiches Decathlon
  (chaussettes et gravel) et de leurs blocs interactifs.

Chaque proposition a été relue, testée dans le navigateur et ajustée par l'équipe. Le site
lui-même n'appelle aucune API d'IA.

## Difficultés rencontrées

- Concilier le défilement horizontal à la molette, le zoom sur les œuvres et l'ascenseur entre
  étages sans conflits d'événements.
- Faire tenir des fiches riches (tableaux, choix) dans un panneau latéral lisible, y compris
  en texte agrandi.
- Exploiter des JSON produits volumineux (~370 Ko) dont l'essentiel est inutile à l'interface,
  et rester honnête sur ce qui est réel (stock, géométrie) ou simulé (créneaux d'atelier).
- Trouver des images libres de droits au bon format et cohérentes entre elles.
- Travailler à plusieurs sur les mêmes fichiers (fusions de branches).
