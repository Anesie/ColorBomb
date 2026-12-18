# Color Bomb

Jeu web multijoueur inspiré de Bomberman, avec comptes utilisateurs, classement et historique des parties.

- Serveur : Node.js / Express
- Temps réel : Socket.IO
- Base de données : MongoDB (via Mongoose)

## Le jeu en bref

Deux équipes s'affrontent : **orange** et **bleu** (couleurs choisies pour rester visibles par les
personnes daltoniennes). Le but n'est pas d'éliminer l'adversaire mais de **colorier le plus de cases
possible** à la couleur de son équipe.

- Une partie dure **1 min 30**.
- Chaque joueur part de la base de son équipe (un coin du plateau). On ne peut ni entrer dans une base
  ni poser de bombe dedans.
- Une bombe explose **3 secondes** après avoir été posée. L'explosion part dans les 4 directions :
  elle colorie les cases à la couleur de l'équipe, détruit les murs cassables et touche les joueurs.
- Un joueur touché revient dans sa base **3 secondes** plus tard, puis reste invincible 3 secondes.
- Un mur cassable détruit laisse un **bonus** : rayon d'explosion +1, invincibilité, vitesse ×2,
  ou une bombe de plus en même temps.
- À la fin du temps, l'équipe qui a le plus de cases coloriées gagne.

Commandes : **flèches** pour se déplacer, **Espace** pour poser une bombe.

Tous les réglages (durées, rayon, nombre de bombes…) sont dans `game/Config.js`.

## Prérequis

- [Node.js](https://nodejs.org/) 20 ou plus récent (testé avec Node 22)
- Une connexion internet pour le premier `npm install`
- Pour jouer depuis deux réseaux différents : un compte gratuit [ngrok](https://ngrok.com/)
  (voir « Jouer à plusieurs sur Internet »)

MongoDB n'a pas besoin d'être installé : il est lancé automatiquement par le projet.

## Installation et lancement

Décompresser l'archive, puis dans un terminal :

```bash
cd ColorBomb
npm install
npm start
```

Puis ouvrir <http://localhost:8080>.

Au premier `npm install`, le paquet `mongodb-memory-server` télécharge un binaire MongoDB
(environ 90 Mo, une seule fois).

Au démarrage, le terminal doit afficher :

```
MONGODB_URI non définie : démarrage de mongodb-memory-server...
MongoDB connecté : colorbombs
Serveur démarré sur le port http://localhost:8080
```

Pour arrêter le serveur : `Ctrl+C` (la base est fermée proprement, les données sont conservées).

### Dépendances installées par `npm install`

`npm install` lit `package.json` et installe tous les paquets dans le dossier `node_modules/`.
Ce dossier n'est pas fourni : il est recréé sur chaque machine.

| Paquet | Rôle |
| --- | --- |
| `express` | Serveur web et routes |
| `express-session` | Sessions (rester connecté) |
| `socket.io` | Parties multijoueur en temps réel |
| `mongoose` | Accès à la base MongoDB |
| `mongodb-memory-server` | Base MongoDB lancée automatiquement |
| `bcrypt` | Chiffrement des mots de passe |
| `dotenv` | Lecture du fichier `.env` (facultatif) |

Si un paquet manque quand même (erreur `Cannot find package '...'`), l'installer à la main,
par exemple : `npm install socket.io`.

Le côté navigateur de Socket.IO n'a rien à installer : le serveur le fournit automatiquement à
l'adresse `/socket.io/socket.io.js`, chargée par `public/jeu.html`.

## Configuration (facultatif)

Sans configuration, le jeu fonctionne directement. Pour changer de base de données, copier le
modèle puis le modifier :

```bash
cp .env.example .env
```

| `MONGODB_URI` dans `.env` | Base utilisée |
| --- | --- |
| non définie (par défaut) | MongoDB lancé automatiquement par `mongodb-memory-server` |
| `mongodb://127.0.0.1:27017/colorbombs` | MongoDB installé sur la machine |
| `mongodb+srv://...` | MongoDB Atlas (cloud) |

Avec la base par défaut :

- les données sont stockées dans le dossier `data/db/` et sont conservées entre deux lancements ;
- chaque ordinateur a **sa propre base** : les comptes créés sur une machine n'existent pas sur une autre ;
- pour repartir d'une base vide : arrêter le serveur et supprimer le dossier `data/`.

Ne jamais publier le fichier `.env` : il peut contenir des mots de passe.

## Comment fonctionne le multijoueur

C'est le **serveur** qui fait tourner la partie (`services/GestionnaireParties.js` avec les classes
du dossier `game/`). Les navigateurs ne font qu'envoyer les touches et afficher ce que le serveur
leur renvoie :

1. Le joueur choisit une équipe : le navigateur envoie `game:join` et le joueur attend dans une file.
2. Dès qu'un joueur de l'équipe opposée arrive, le serveur crée une partie et prévient les deux joueurs.
3. Les touches sont envoyées au serveur (`game:input`, `game:action`), qui applique les règles.
4. 20 fois par seconde, le serveur envoie l'état du jeu à tous les joueurs (`game:state`).
5. À la fin, le serveur enregistre la partie et les statistiques des joueurs dans MongoDB.

**Important : un seul ordinateur lance le serveur.** Si chaque joueur lance `npm start` de son côté,
il y a deux serveurs séparés et les joueurs ne se rencontrent jamais. Un joueur lance le serveur,
les autres ouvrent simplement son adresse dans leur navigateur.

Une partie se joue à 1 contre 1, chaque joueur avec **son propre compte**.

## Tester le multijoueur sur un seul ordinateur

1. Lancer `npm start`.
2. Ouvrir <http://localhost:8080/jeu.html> dans **deux navigateurs différents** (par exemple
   Safari et Chrome, ou une fenêtre normale et une fenêtre de navigation privée).
   Deux onglets du même navigateur partagent la même session, donc le même joueur.
3. Se connecter avec un compte différent dans chaque navigateur.
4. Choisir « orange » dans l'un et « bleu » dans l'autre : la partie démarre dans les deux.
5. Cliquer dans une fenêtre avant d'y jouer (une fenêtre en arrière-plan ne reçoit pas le clavier).

## Jouer à plusieurs sur le même réseau Wi-Fi

Si les joueurs sont connectés au **même réseau** :

1. Sur l'ordinateur qui fait serveur, lancer `npm start`.
2. Trouver son adresse IP locale. Sur Mac : `ipconfig getifaddr en0` (sinon dans les réglages Wi-Fi).
   Elle ressemble à `192.168.0.22`.
3. Les autres joueurs ouvrent `http://ADRESSE-IP:8080`, par exemple `http://192.168.0.22:8080`.
4. Chaque joueur crée un compte sur ce serveur, puis les joueurs choisissent des équipes opposées.

Si la page ne s'affiche pas : autoriser `node` dans le pare-feu de l'ordinateur serveur.
Certains réseaux (comme eduroam) bloquent les connexions entre ordinateurs : utiliser alors la
méthode ci-dessous, ou un partage de connexion depuis un téléphone.

## Jouer à plusieurs sur Internet

Cette méthode permet à des joueurs situés **sur des réseaux différents** (chacun chez soi) de jouer
ensemble.

### Pourquoi un outil en plus ?

L'adresse `http://localhost:8080` ne fonctionne que sur l'ordinateur qui lance le serveur.
Cet ordinateur n'est pas non plus joignable directement depuis Internet : la box ou le réseau
bloquent les connexions venant de l'extérieur.

**ngrok** crée une adresse publique en HTTPS (par exemple `https://exemple.ngrok-free.dev`) et
redirige tout ce qui arrive sur cette adresse vers le port 8080 de l'ordinateur serveur.
ngrok ne fait que transporter les connexions : toute la logique du jeu et la synchronisation
restent dans notre serveur Node.js et Socket.IO.

### Étape 1 : installer ngrok (une seule fois, sur l'ordinateur serveur)

Seul l'ordinateur qui lance le serveur a besoin de ngrok. Les autres joueurs n'installent rien.

1. Créer un compte gratuit sur <https://ngrok.com/>.
2. Installer ngrok :
   - sur Mac avec Homebrew : `brew install ngrok` ;
   - sinon, télécharger la version pour son système sur la page de téléchargement de ngrok
     et suivre les instructions affichées.
3. Copier son « authtoken » depuis le tableau de bord ngrok, puis l'enregistrer :

   ```bash
   ngrok config add-authtoken VOTRE_AUTHTOKEN
   ```

### Étape 2 : lancer le jeu et le tunnel

Il faut **deux terminaux ouverts en même temps** sur l'ordinateur serveur.

Terminal 1, dans le dossier du projet :

```bash
npm start
```

Terminal 2 :

```bash
ngrok http 8080
```

Le port est bien **8080** (le port du jeu), et non 80 comme dans les exemples de ngrok.

Avec un compte gratuit, ngrok attribue aussi une **adresse fixe** à chaque compte, affichée dans
le tableau de bord. Pour l'utiliser (l'adresse reste alors la même à chaque lancement) :

```bash
ngrok http 8080 --url https://VOTRE-ADRESSE.ngrok-free.dev
```

ngrok affiche alors `Session Status: online` et une ligne `Forwarding` avec l'adresse publique.

### Étape 3 : rejoindre la partie

1. Envoyer l'adresse `https://...ngrok-free.dev` aux autres joueurs.
2. Chaque joueur ouvre cette adresse. À la première visite, ngrok peut afficher une page
   d'avertissement : cliquer sur le bouton pour continuer.
3. Chaque joueur **crée un compte** : les comptes sont enregistrés dans la base de l'ordinateur
   serveur, pas sur la machine des joueurs.
4. Les joueurs choisissent des équipes opposées : la partie démarre.

Le joueur qui héberge peut jouer depuis `http://localhost:8080` ou depuis l'adresse ngrok.

### À savoir

- L'ordinateur serveur doit rester allumé, avec les **deux** terminaux ouverts pendant toute la partie.
- Sans `--url`, l'adresse change à chaque lancement de ngrok : il faut la renvoyer aux joueurs.
- Tant que ngrok tourne, toute personne qui connaît l'adresse peut accéder au jeu.
  Arrêter ngrok avec `Ctrl+C` après les parties.
- Si la page ngrok affiche une erreur de connexion, vérifier que `npm start` tourne bien.
- Les sessions sont gardées en mémoire : après un redémarrage du serveur, les joueurs doivent se
  reconnecter.

## Structure du projet

```
server.js                      Point d'entrée : sessions, routes, Socket.IO, démarrage
game/                          Règles du jeu (Partie, Plateau, Joueur, Bombe, Bonus, Config)
services/GestionnaireParties.js  File d'attente et parties multijoueur en temps réel
db/connect.js                  Connexion MongoDB (locale automatique, installée ou Atlas)
Models/                        Schémas Mongoose : Users.js (comptes), Game.js (parties)
routes/Auth.js                 Connexion, inscription, déconnexion
routes/Data.js                 Classement, statistiques, réglages, historique
routes/Page.js                 Pages HTML (certaines nécessitent d'être connecté)
public/                        Pages, CSS, scripts du navigateur, sprites, musique
Test.js                        Vérification des règles principales du jeu
```

Pour vérifier les règles du jeu sans serveur ni base de données :

```bash
node Test.js
```

## Pages

| URL | Connexion requise |
| --- | --- |
| `/` | non |
| `/connexion.html` | non |
| `/option.html` | non |
| `/jeu.html` | oui |
| `/scores.html` | oui |

Sans être connecté, les pages protégées redirigent vers `/connexion.html`, puis ramènent à la
page demandée après la connexion.

## Base de données

MongoDB contient deux collections :

- **`users`** : un document par joueur, avec son nom, son mot de passe chiffré (bcrypt),
  ses statistiques (parties jouées, victoires, défaites, égalités, score total) et ses touches.
- **`games`** : un document par partie terminée, avec ses dates, l'équipe gagnante,
  les équipes et la liste des joueurs avec leur score.

La page des scores (`/scores.html`) affiche les 3 meilleurs joueurs à partir de `users`.

## API

Toutes les routes sont préfixées par `/api`. Les routes marquées « oui » renvoient `401` si
l'utilisateur n'est pas connecté.

| Méthode | Route | Connexion | Description |
| --- | --- | --- | --- |
| POST | `/api/login` | non | Connexion. Corps : `username`, `password`. Avec `register: true`, crée le compte |
| POST | `/api/logout` | non | Déconnexion |
| GET | `/api/user` | non | Utilisateur de la session courante |
| GET | `/api/leaderboard` | non | Classement. Paramètres : `sort=score` (sinon tri par victoires), `limit` (1 à 50, défaut 10) |
| GET | `/api/me/stats` | oui | Statistiques du joueur connecté |
| GET | `/api/me/settings` | oui | Touches enregistrées |
| PUT | `/api/me/settings` | oui | Modifier les touches. Corps : `up`, `down`, `left`, `right`, `bomb` (au moins une) |
| GET | `/api/me/games` | oui | Les 20 dernières parties du joueur |

Messages Socket.IO (avec la session de connexion du site) :

| Sens | Message | Contenu |
| --- | --- | --- |
| navigateur → serveur | `game:join` | `{ equipe: "orange" \| "bleu" }` |
| navigateur → serveur | `game:input` | direction (`haut`, `bas`, `gauche`, `droite`) ou `null` |
| navigateur → serveur | `game:action` | `"bombe"` |
| navigateur → serveur | `game:cancel` | quitter la file d'attente |
| serveur → navigateur | `game:waiting` | en attente d'un adversaire |
| serveur → navigateur | `game:started` | la partie commence |
| serveur → navigateur | `game:state` | état complet du jeu |
| serveur → navigateur | `game:finished` | équipe gagnante et scores |
| serveur → navigateur | `game:opponent-left` | l'adversaire s'est déconnecté |

## Problèmes fréquents

- **`Cannot find package 'socket.io'`** (ou `express`, `bcrypt`…) : les paquets ne sont pas
  installés. Lancer `npm install` dans le dossier du projet.
- **`npm install` bloqué, erreur `ETIMEDOUT` ou `ECONNRESET`** : le réseau bloque npm (par exemple
  eduroam). Faire l'installation avec une autre connexion, puis revenir sur le réseau habituel.
- **`Impossible de démarrer sur le port 8080`** (`EADDRINUSE`) : un autre serveur tourne déjà.
  Le fermer avec `Ctrl+C` dans son terminal.
- **Échec du téléchargement de MongoDB pendant `npm install`** : vérifier la connexion internet,
  puis relancer `npm install`.
- **La partie ne démarre pas** : il faut deux joueurs connectés avec deux comptes différents,
  dans des équipes opposées, **sur le même serveur**.
- **Un autre joueur n'arrive pas à ouvrir le jeu** : vérifier que `npm start` (et ngrok, pour
  Internet) tournent sur l'ordinateur serveur, et que l'adresse envoyée est la bonne.
- **`Could not connect to any servers in your MongoDB Atlas cluster`** : `MONGODB_URI` pointe vers
  Atlas, mais l'adresse IP n'est pas autorisée. Commenter la ligne dans `.env` pour utiliser la
  base locale.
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
