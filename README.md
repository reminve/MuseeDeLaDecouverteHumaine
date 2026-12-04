# MuseeDeLaDecouverteHumaine

Musée de la découverte humaine — Nuit de l'Info 2026.

## Lancer le musée

Avec Docker :

```sh
docker compose up --build
```

Le musée est servi sur `http://localhost:5173`. Pour vérifier l'image de production,
utiliser `docker compose --profile prod up --build app-prod` ; elle est disponible sur
`http://localhost:8080`.

Sans Docker :

```sh
npm install
npm run dev
```

Vite affiche l'adresse locale à ouvrir. Le palier spécial Decathlon est accessible à
`/musee/decathlon`, ou en sélectionnant l'année 2026 dans le musée. Il relie les étages
2016–2025 et 2027–2035.

## Palier Decathlon

L'étage 2026 reprend la galerie horizontale pixelisée du musée, avec le code couleur bleu
Decathlon. La molette fait défiler les produits ; à la fin, continuer vers le bas appelle
l'ascenseur vers 2027, et remonter au début appelle l'ascenseur vers 2025.

Six produits sont présentés : la tente Quechua 2 Seconds, le masque Subea Easybreath 900,
les chaussettes Artengo RS 100 et le gravel Van Rysel GRVL AF issus du défi, le vélo de
course Van Rysel RCR-F Pro et le ballon KIPSTA UEFA Europa League 26/27. Chaque œuvre
ouvre une description adaptée aux niveaux débutant/expert, des détails et des conseils.
La pointure des chaussettes est guidée automatiquement. Synthèse vocale, lecture épurée,
contraste renforcé et texte agrandi sont aussi proposés, sans API externe.

Sources complémentaires : [histoire de la tente 2 Seconds](https://www.decathlon.com/blogs/inside-decathlon/innovation-at-decathlon),
[histoire du masque Easybreath](https://www.decathlon.fr/c/stories/le-masque-integral-qui-a-revolutionne-le-snorkeling_64a7814e-3de6-4122-bb4c-8b0e8d3da0b2),
[fiche du Van Rysel RCR-F Pro](https://www.decathlon.fr/p/velo-de-route-shimano-ultegra-di2-2x12v-capteur-de-puissance-rcr-f-pro-gris/381597/c180m9002372)
et [ballon KIPSTA UEFA 26/27](https://www.decathlon.fr/p/ballon-officiel-de-l-uefa-europa-league-26-27-taille-5-vendu-avec-boite/373105/c227c382c379m8968360).
Les liens externes s'ouvrent sur le site Decathlon.

## Déploiement

Le projet n'est pas encore hébergé. Après déploiement, l'URL de production pourra être
ajoutée ici ; la page Decathlon sera disponible à `/musee/decathlon`.
