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

## Parcours et fonctionnalités

- **Musée chronologique :** les étages 2006–2015, 2016–2025 et 2027–2035 sont chargés
  depuis `src/data/discoveries.json`. Faites défiler horizontalement pour explorer les
  œuvres ; aux extrémités, la molette déclenche l'ascenseur vers l'époque voisine.
- **Étage spécial Decathlon 2026 :** accessible en sélectionnant 2026 ou directement à
  [`/musee/decathlon`](http://localhost:5173/musee/decathlon). Cette galerie présente
  six produits phares avec descriptions adaptées au niveau de lecture, guide de pointure,
  conseils d'accessoires, caractéristiques, liens atelier et synthèse vocale. Elle garde
  le code couleur bleu Decathlon et le défilement horizontal du musée.
- **Femri :** le guide accompagne les visiteurs, réagit aux réponses et propose des
  préférences de présence et d'intrusion mémorisées dans le navigateur.
- **Accessibilité :** navigation clavier, mode lecture épurée, contraste renforcé,
  texte agrandi et synthèse vocale sont disponibles dans la fiche Decathlon.

Les descriptions adaptées utilisent des contenus locaux : aucune API d'IA ou clé externe
n'est nécessaire.

## Produits Decathlon

La galerie présente la tente Quechua 2 Seconds, le masque Subea Easybreath 900, les
chaussettes Artengo RS 100, le gravel Van Rysel GRVL AF, le vélo de course Van Rysel RCR-F
Pro et le ballon KIPSTA UEFA Europa League 26/27.

## Déploiement

Le projet n'est pas encore hébergé en ligne. Après déploiement, ajouter ici l'URL de
production ; la page Decathlon restera accessible à `/musee/decathlon`.

Code source : [reminve/MuseeDeLaDecouverteHumaine](https://github.com/reminve/MuseeDeLaDecouverteHumaine).
