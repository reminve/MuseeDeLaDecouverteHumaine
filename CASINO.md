# Guide jury : le défi de Femri

Défi CGI de la Nuit de l'Info 2026, Musée de la Découverte Humaine.

## Où se trouve la fonctionnalité et comment l'utiliser

Elle fait partie du parcours du musée, sans page à part.

1. Entrez dans le musée (depuis l'accueil, ou directement sur `/musee`) : Femri vous offre **30 points** pour démarrer.
2. Répondez aux quiz des œuvres : chaque bonne réponse rapporte **10 points** (une seule fois
   par œuvre). Le total s'affiche à droite de la frise, en haut de l'étage.
3. En arrivant au bout de l'étage, **Femri propose un pari** dans sa bulle : jouer vos points
   sur trois questions plus difficiles, portant sur les découvertes de l'étage. Répondez-lui
   directement (« Relever le défi » ou « Non merci ») ; refuser garde vos points. Il le
   propose même si vous n'avez pas consulté toutes les œuvres : tant que vous ne lui avez pas
   répondu, on ne monte pas à l'étage suivant, et sa bulle ne peut pas être fermée. Sans aucun
   point, il vous prête ses 10 points de dépannage pour jouer (une seule fois par visite). Le panneau de
   fin d'étage permet de revoir sa proposition. Si Femri est coupé, il ne propose pas de
   défi (et ne retient pas le visiteur) : le rappeler suffit pour qu'il le propose.
4. Avant chaque question, choisissez votre mise (10, 25, 50 ou tout). Bonne réponse : la mise
   est **toujours doublée**. Mauvaise réponse : elle est perdue. Une courte explication suit
   chaque réponse.
   - **Tombé à zéro ?** Si son dépannage n'a pas encore servi, Femri vous redonne **10 points** et prévient que
     c'est la seule fois.
   - **Retombé à zéro ?** Vous êtes **éliminé** : le défi s'arrête, Femri l'annonce, et il ne
     propose plus de défi à la fin des étages suivants. La visite et les quiz continuent.
5. À la fin de la visite (écran de fin du casse-briques de l'étage mystère), votre score vous
   donne un **rang** : Bronze, Argent, Or ou Platine.

Aucun argent réel : les points ne s'achètent pas et n'ont aucune valeur hors du musée.

## Mécanique casino retenue et valeur apportée

**Quitte ou double.** Les points gagnés en visitant deviennent une mise : le visiteur décide
lui-même ce qu'il risque, selon sa certitude.

- Les questions du défi reprennent des détails des fiches et des anecdotes de Femri : elles
  récompensent une visite attentive et donnent une raison de lire les fiches jusqu'au bout ;
- choisir sa mise oblige à se demander « suis-je vraiment sûr ? », une bonne façon de
  mémoriser ;
- le rang final donne un objectif à toute la visite (et une raison de la refaire).

### Calibrage des rangs

| Rang | Score |
| --- | --- |
| Bronze | 0 à 149 points |
| Argent | 150 à 299 points |
| Or | 300 à 599 points |
| Platine | 600 points et plus |

Les quatre étages chronologiques comptent 20 œuvres, soit 200 points au maximum sans parier :
un sans-faute aux quiz donne l'Argent. L'Or demande d'avoir gagné des défis, le Platine d'avoir
misé gros et d'avoir eu raison.

## Lancer le projet

```sh
docker compose up --build
```

Puis ouvrir `http://localhost:5173/musee`. Sans Docker : `npm install` puis `npm run dev`.

Site en ligne : _à compléter_. Code source :
[reminve/MuseeDeLaDecouverteHumaine](https://github.com/reminve/MuseeDeLaDecouverteHumaine).

## Organisation du code

| Fichier | Rôle |
| --- | --- |
| `src/data/discoveries.json` | Questions du défi de chaque étage (champ `challenge`, traduisible) |
| `src/game/score.ts` | Points, règle du ×2, rangs (store React partagé, `sessionStorage`) |
| `src/components/museum/ChallengeDialog.tsx` | Le défi : mise puis question, trois fois |
| `src/components/museum/FloorGallery.tsx` | Points des quiz, proposition en fin d'étage |
| `src/App.tsx` | Répliques de Femri (proposition, résultats, bilan) |
| `src/pages/Nuclear404Page.tsx` | Score final et rang |
