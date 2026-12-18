# Color Bomb

Jeu web multijoueur avec comptes utilisateurs, classement et historique des parties.
Serveur Node.js / Express, base de données MongoDB (via Mongoose).

## Prérequis

- [Node.js](https://nodejs.org/) 20 ou plus récent (testé avec Node 22)
- C'est tout : MongoDB est installé automatiquement par `npm install` (voir ci-dessous)

## Installation et lancement

```bash
git clone https://github.com/Anesie/ColorBomb.git
cd ColorBomb
git switch NewBDD_version_local
npm install
npm start
```

Puis ouvrir <http://localhost:8080>.

Au premier `npm install`, le paquet `mongodb-memory-server` télécharge un binaire MongoDB
(environ 90 Mo, une seule fois). Une connexion internet est donc nécessaire pour cette étape.

Au démarrage, le terminal doit afficher :

```
MONGODB_URI non définie : démarrage de mongodb-memory-server...
MongoDB connecté : colorbombs
Serveur démarré sur le port 8080
```

Pour arrêter le serveur : `Ctrl+C` (la base est fermée proprement, les données sont conservées).

## Base de données

Le choix de la base se fait dans le fichier `.env` avec la variable `MONGODB_URI` :

| `MONGODB_URI` | Base utilisée |
| --- | --- |
| non définie (par défaut) | MongoDB lancé automatiquement par `mongodb-memory-server` |
| `mongodb://127.0.0.1:27017/colorbombs` | MongoDB installé sur la machine |
| `mongodb+srv://...` ou `mongodb://...mongodb.net...` | MongoDB Atlas (cloud, partagé) |

Pour changer de base, décommenter la ligne voulue dans `.env` (retirer le `#`) puis relancer `npm start`.

Avec la base par défaut :

- les données sont stockées dans le dossier `data/db/` et sont conservées entre deux lancements ;
- chaque développeur a **sa propre base** : les comptes et les scores ne sont pas partagés ;
- pour repartir d'une base vide, arrêter le serveur et supprimer le dossier `data/` ;
- `data/` est dans `.gitignore`, il ne faut pas le commiter.

## Jouer à plusieurs sur Internet

Le serveur gère les parties en temps réel avec Socket.IO. Les deux joueurs doivent avoir
un compte, ouvrir la même adresse du site, puis choisir des équipes opposées. La partie
ne démarre que lorsque les deux joueurs sont connectés.

Pour un essai depuis deux réseaux différents, sur l’ordinateur qui héberge le jeu :

1. Lancer `npm start` et vérifier que le site fonctionne sur `http://localhost:8080`.
2. Installer et lancer un outil de tunnel HTTPS, par exemple ngrok, avec
   `ngrok http 8080`.
3. Envoyer aux autres joueurs l’adresse HTTPS temporaire fournie par le tunnel.

L’ordinateur hôte doit rester allumé avec le serveur et le tunnel actifs. Une URL de
tunnel peut changer après un redémarrage. Pour un site permanent, héberger Node.js et
MongoDB sur des services accessibles en ligne et configurer `PORT`, `MONGODB_URI` et
un `SESSION_SECRET` aléatoire dans l’environnement de déploiement. Ne pas publier le
fichier `.env` ni exposer MongoDB directement aux navigateurs.

Les sessions sont conservées en mémoire pendant les essais : les joueurs devront se
reconnecter après un redémarrage du serveur. L’hébergement sur plusieurs instances
nécessite un magasin de sessions partagé et un adaptateur Socket.IO.

## Structure du projet

```
server.js           Point d'entrée : sessions, routes, démarrage du serveur
db/connect.js       Connexion MongoDB (Atlas, locale ou mongodb-memory-server)
services/           Gestionnaire de matchmaking et de parties temps réel
Models/             Schémas Mongoose (utilisateurs, parties)
routes/Auth.js      Connexion, inscription, déconnexion
routes/Data.js      Classement, statistiques, réglages, historique
routes/Page.js      Pages HTML (certaines nécessitent d'être connecté)
public/             Fichiers statiques (HTML, CSS, JS, images)
```

## Pages

| URL | Connexion requise |
| --- | --- |
| `/` | non |
| `/connexion.html` | non |
| `/option.html` | non |
| `/jeu.html` | oui |
| `/scores.html` | oui |

Sans être connecté, les pages protégées redirigent vers `/connexion.html`.

## API

Toutes les routes sont préfixées par `/api`. Les routes marquées « oui » renvoient `401` si l'utilisateur n'est pas connecté.

| Méthode | Route | Connexion | Description |
| --- | --- | --- | --- |
| POST | `/api/login` | non | Connexion. Corps : `username`, `password`. Avec `register: true`, crée le compte |
| POST | `/api/logout` | non | Déconnexion |
| GET | `/api/user` | non | Utilisateur de la session courante |
| GET | `/api/leaderboard` | non | Classement. Paramètres : `sort=score` (sinon tri par victoires), `limit` (1 à 50, défaut 10) |
| GET | `/api/me/stats` | oui | Statistiques du joueur connecté |
| GET | `/api/me/settings` | oui | Touches configurées |
| PUT | `/api/me/settings` | oui | Modifier les touches. Corps : `up`, `down`, `left`, `right`, `bomb` (au moins une) |
| GET | `/api/me/games` | oui | Les 20 dernières parties du joueur |

La partie utilise aussi Socket.IO, avec la session de connexion du site. Le navigateur
envoie `game:join` (`{ equipe: "orange" | "bleu" }`), `game:input` (direction ou `null`),
`game:action` (`"bombe"`) et `game:cancel`. Le serveur diffuse notamment `game:state`,
`game:started`, `game:finished` et `game:opponent-left`.

## Problèmes fréquents

- **`Could not connect to any servers in your MongoDB Atlas cluster`** : `MONGODB_URI` pointe vers Atlas,
  mais l'adresse IP n'est pas autorisée (Atlas → Network Access) ou le réseau bloque le port 27017.
  Solution : commenter la ligne Atlas dans `.env` pour utiliser la base locale.
- **`Impossible de démarrer sur le port 8080`** (`EADDRINUSE`) : un autre serveur tourne déjà. Le fermer (`Ctrl+C` dans son terminal).
- **Échec du téléchargement de MongoDB pendant `npm install`** : vérifier la connexion internet,
  puis relancer `npm install`.
