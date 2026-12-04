# Musée de la Découverte Humaine

Projet développer pour la Nuit de l'Info 2026 : découvrez les inventions du musée, répondez
aux quiz et voyagez d'époque en époque.

## Lancer le projet

**Avec Docker** (recommandé) :

```sh
docker compose up -d --build
```

Ouvrir http://localhost:5173. Pour lancer la version de production : `docker compose --profile prod up -d --build app-prod`, puis ouvrir http://localhost:8080. Pour couper la version de production : `docker compose --profile prod stop app-prod`

**En local, sans Docker** - Node.js 22+ et npm requis :

```sh
npm ci
npm run dev
```

Vite indique l'adresse locale (généralement http://localhost:5173). Vérifications :
`npm run build` et `npm run lint`.

## Liens

- **GitHub Pages :** :
  https://reminve.github.io/MuseeDeLaDecouverteHumaine/
- **Étage Decathlon :**
  https://reminve.github.io/MuseeDeLaDecouverteHumaine/musee/decathlon
- **Démo Café (`litha-coffee-component`) :**
  https://reminve.github.io/MuseeDeLaDecouverteHumaine/democafe
- **Code source :** [reminve/MuseeDeLaDecouverteHumaine](https://github.com/reminve/MuseeDeLaDecouverteHumaine)

Le déploiement se lance automatiquement à chaque push sur `main`. Dans GitHub, choisir
**Settings → Pages → Build and deployment → GitHub Actions**.

## Défi Decathlon - Description produit caméléon

L'étage 2026 présente six produits. Les fiches des chaussettes Artengo RS 100 et du gravel
Van Rysel GRVL AF adaptent leur contenu au produit : guide de pointure ou de taille du cadre,
caractéristiques, conseils et accessoires contextuels. Les créneaux d'atelier sont simulés.

La galerie propose aussi une lecture épurée, contraste et texte ajustables, navigation clavier
et synthèse vocale. Les descriptions sont locales : aucune API d'IA n'est utilisée.

## Défi CESI - Mascotte

Femri est une mascotte pixelisée qui guide les visiteurs et réagit aux quiz et à leur
navigation. Ses préférences sont conservées dans le navigateur.

**À tester :**

1. Répondre faux à un quiz : Femri donne une réaction et une anecdote.
2. En mode **Complet**, répondre juste : elle félicite parfois et peut ajouter une anecdote
   bonus. Réessayer si elle ne se déclenche pas (réactions aléatoires).
3. En mode **Complet**, rester inactif 30 secondes puis bouger la souris : Femri réagit à
   l'absence puis au retour.
4. En mode **Complet**, changer d'étage avec l'ascenseur : Femri annonce la destination.

Régler l'intrusion sur **Complet**, **Discret** ou **Minimal** dans les contrôles de Femri.
**Couper** masque la mascotte ; **Rappeler Femri** la réactive. Le mode Complet active le
bonus après une bonne réponse.

## Défi CGI - Le défi de Femri

Femri offre 30 points au début de la visite, et les bonnes réponses aux quiz rapportent 10 points. En fin d'étage, Femri propose dans sa bulle
de les jouer (on peut refuser) : trois questions plus difficiles sur les découvertes de l'étage,
avec une mise choisie avant chacune, toujours doublée en cas de bonne réponse et perdue sinon.
À la fin de la visite, le score donne un rang : Bronze, Argent, Or ou Platine. Aucun argent réel.

**À tester :**

1. Réussir un ou deux quiz, puis aller au bout de l'étage : Femri propose son pari
   (« Relever le défi » ou « Non merci »).
2. Tout miser et perdre : Femri dépanne de 30 points, une seule fois. Retomber à zéro élimine
   des défis pour le reste de la visite.
3. Finir le casse-briques de l'étage mystère : le rang s'affiche sur l'écran de fin.

Guide détaillé pour le jury : [CASINO.md](CASINO.md).

## Réalisation

React, TypeScript et Vite ; contenu du musée dans des données JSON ; navigation et transitions
gérées côté client. Le défilement horizontal à la molette, le zoom des œuvres et l'ascenseur
ont demandé une gestion des événements clavier et souris.

Claude et Antigravity ont servi d'assistants de développement, notamment pour l'accessibilité
et les fiches Decathlon. Le code a été relu et ajusté par nous même. Les données et réactions
du site ne reposent pas sur une IA en ligne.

## Licence

Le code original est publié sous MIT ; les illustrations et autres assets tiers gardent leurs
licences respectives. Voir [LICENSE](./LICENSE) et [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md).
