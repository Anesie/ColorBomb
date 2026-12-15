# ProjetWeb-Client-

Jeu multijoueur inspiré de Bomberman (Master MIASHS).

## Prérequis

- Node.js (version 18 ou supérieure)
- Une base MongoDB (MongoDB Atlas ou MongoDB local)

## Installation

```
npm install
```

## Configuration

Copier `.env.example` en `.env` à la racine du projet, puis remplacer
`<utilisateur>` et `<mot_de_passe>` par les identifiants de la base de données
(à demander au responsable du projet, ne pas les commiter). Retirer aussi les
chevrons `<` `>` :

```
MONGODB_URI=mongodb://<utilisateur>:<mot_de_passe>@ac-jke39rp-shard-00-00.hjqqlzc.mongodb.net:27017,ac-jke39rp-shard-00-01.hjqqlzc.mongodb.net:27017,ac-jke39rp-shard-00-02.hjqqlzc.mongodb.net:27017/colorbombs?ssl=true&replicaSet=atlas-z3od33-shard-0&authSource=admin&retryWrites=true&w=majority
```

Le nom de la base (`colorbombs`) se place après le dernier `/` et avant le `?`.

Pour une base locale : `MONGODB_URI=mongodb://127.0.0.1:27017/colorbombs`

Si vous utilisez Atlas, votre adresse IP doit être autorisée dans
Network Access.

## Lancement

```
node server.js
```

Le serveur est disponible sur http://localhost:8080
# Color Bomb
