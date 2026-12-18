import { randomUUID } from 'node:crypto';
import { Game } from '../Models/Game.js';
import { User } from '../Models/Users.js';
import Partie from '../game/Partie.js';

const EQUIPES = ['orange', 'bleu'];
const EQUIPE_OPPOSEE = { orange: 'bleu', bleu: 'orange' };
const DIRECTIONS = new Set(['haut', 'bas', 'gauche', 'droite']);
const FREQUENCE_ETAT_MS = 50;

class GestionnaireParties {
  constructor(io) {
    this.io = io;
    this.attente = { orange: [], bleu: [] };
    this.parties = new Map();
    this.partieParSocket = new Map();

    io.on('connection', (socket) => this.connecter(socket));
  }

  connecter(socket) {
    const session = socket.request.session;
    const joueur = {
      socketId: socket.id,
      userId: session.userId,
      nom: session.username,
    };

    socket.on('game:join', (demande) => {
      void this.rejoindre(socket, joueur, demande).catch((err) => {
        console.error('Erreur de mise en file multijoueur :', err);
        socket.emit('game:error', 'Impossible de rejoindre une partie.');
      });
    });
    socket.on('game:cancel', () => {
      this.retirerDeLaFile(socket.id);
      socket.emit('game:cancelled');
    });
    socket.on('game:input', (direction) => this.recevoirDirection(socket, direction));
    socket.on('game:action', (action) => this.recevoirAction(socket, action));
    socket.on('disconnect', () => this.deconnecter(socket));
  }

  async rejoindre(socket, joueur, demande) {
    const equipe = demande && demande.equipe;
    if (!EQUIPES.includes(equipe)) {
      socket.emit('game:error', 'Choix d’équipe invalide.');
      return;
    }

    if (this.partieParSocket.has(socket.id)) {
      socket.emit('game:error', 'Tu es déjà dans une partie.');
      return;
    }

    this.retirerDeLaFile(socket.id);
    joueur.equipe = equipe;

    const fileOpposee = this.attente[EQUIPE_OPPOSEE[equipe]];
    let adversaire;
    while (fileOpposee.length && !adversaire) {
      const candidat = fileOpposee.shift();
      if (this.io.sockets.sockets.has(candidat.socketId)) {
        adversaire = candidat;
      }
    }

    if (!adversaire) {
      this.attente[equipe].push(joueur);
      socket.emit('game:waiting', 'En attente d’un joueur dans l’équipe opposée…');
      return;
    }

    await this.demarrerPartie(adversaire, joueur);
  }

  async demarrerPartie(joueurA, joueurB) {
    const joueurs = [joueurA, joueurB];
    const joueurOrange = joueurs.find((joueur) => joueur.equipe === 'orange');
    const joueurBleu = joueurs.find((joueur) => joueur.equipe === 'bleu');
    const roomId = randomUUID();
    const partie = new Partie(1);

    partie.ajouterJoueur(joueurOrange.socketId, joueurOrange.nom, 'orange');
    partie.ajouterJoueur(joueurBleu.socketId, joueurBleu.nom, 'bleu');

    const sockets = joueurs.map((joueur) =>
      this.io.sockets.sockets.get(joueur.socketId)
    );
    if (sockets.some((socket) => !socket)) {
      for (const joueur of joueurs) {
        if (this.io.sockets.sockets.has(joueur.socketId)) {
          this.attente[joueur.equipe].push(joueur);
          this.io.to(joueur.socketId).emit(
            'game:waiting',
            'L’autre joueur s’est déconnecté. Recherche d’un adversaire…'
          );
        }
      }
      return;
    }

    for (let index = 0; index < joueurs.length; index++) {
      await sockets[index].join(roomId);
      this.partieParSocket.set(joueurs[index].socketId, roomId);
    }

    const match = {
      roomId,
      partie,
      joueurs,
      directions: new Map(),
      demarreeLe: new Date(),
      intervalle: null,
      nettoyage: null,
      terminee: false,
    };

    this.parties.set(roomId, match);
    partie.demarrer();

    for (const joueur of joueurs) {
      this.io.to(joueur.socketId).emit('game:started', {
        joueurId: joueur.socketId,
        equipe: joueur.equipe,
      });
    }

    match.intervalle = setInterval(() => this.mettreAJour(match), FREQUENCE_ETAT_MS);
    this.io.to(roomId).emit('game:state', partie.getEtat());
  }

  recevoirDirection(socket, direction) {
    const match = this.trouverPartie(socket);
    if (!match || match.terminee) return;

    if (direction !== null && !DIRECTIONS.has(direction)) {
      socket.emit('game:error', 'Direction invalide.');
      return;
    }
    match.directions.set(socket.id, direction);
  }

  recevoirAction(socket, action) {
    const match = this.trouverPartie(socket);
    if (!match || match.terminee || action !== 'bombe') return;

    match.partie.poserBombe(socket.id);
  }

  mettreAJour(match) {
    for (const joueur of match.joueurs) {
      const direction = match.directions.get(joueur.socketId);
      if (direction) {
        match.partie.deplacer(joueur.socketId, direction);
      }
    }

    const etat = match.partie.getEtat();
    this.io.to(match.roomId).emit('game:state', etat);
    if (!etat.enCours) {
      void this.terminerPartie(match);
    }
  }

  async terminerPartie(match) {
    if (match.terminee) return;
    match.terminee = true;
    clearInterval(match.intervalle);
    match.partie.arreter();

    const scores = match.partie.calculerScores();
    const gagnant = match.partie.getGagnant();
    this.io.to(match.roomId).emit('game:finished', { gagnant, scores });

    try {
      await this.enregistrerResultats(match, gagnant, scores);
    } catch (err) {
      console.error(`Enregistrement des résultats impossible (${match.roomId}) :`, err);
      this.io.to(match.roomId).emit(
        'game:save-error',
        'La partie est terminée, mais son résultat n’a pas pu être enregistré.'
      );
    }

    match.nettoyage = setTimeout(() => this.supprimerPartie(match), 60_000);
  }

  async enregistrerResultats(match, gagnant, scores) {
    await Game.create({
      matchId: match.roomId,
      roomId: match.roomId,
      startedAt: match.demarreeLe,
      endedAt: new Date(),
      planDurationSec: 90,
      winnerTeam: gagnant === 'egalite' ? null : gagnant,
      teams: EQUIPES.map((equipe) => ({
        name: equipe,
        players: 1,
        score: scores[equipe],
      })),
      players: match.joueurs.map((joueur) => ({
        user: joueur.userId,
        username: joueur.nom,
        team: joueur.equipe,
        score: scores[joueur.equipe],
      })),
    });

    await Promise.all(
      match.joueurs.map((joueur) => {
        const resultat = gagnant === 'egalite'
          ? 'draws'
          : gagnant === joueur.equipe
            ? 'wins'
            : 'loses';
        return User.updateOne(
          { _id: joueur.userId },
          {
            $inc: {
              'stats.gamesPlayed': 1,
              [`stats.${resultat}`]: 1,
              'stats.totalScore': scores[joueur.equipe],
            },
          }
        ).then((resultatMiseAJour) => {
          if (resultatMiseAJour.matchedCount !== 1) {
            throw new Error(`Joueur introuvable lors de l’enregistrement : ${joueur.userId}`);
          }
        });
      })
    );
  }

  deconnecter(socket) {
    this.retirerDeLaFile(socket.id);
    const match = this.trouverPartie(socket);
    if (!match || match.terminee) return;

    match.partie.arreter();
    clearInterval(match.intervalle);
    this.io.to(match.roomId).emit('game:opponent-left');
    this.supprimerPartie(match);
  }

  trouverPartie(socket) {
    const roomId = this.partieParSocket.get(socket.id);
    return roomId ? this.parties.get(roomId) : null;
  }

  retirerDeLaFile(socketId) {
    for (const equipe of EQUIPES) {
      this.attente[equipe] = this.attente[equipe].filter(
        (joueur) => joueur.socketId !== socketId
      );
    }
  }

  supprimerPartie(match) {
    clearInterval(match.intervalle);
    clearTimeout(match.nettoyage);
    this.parties.delete(match.roomId);
    for (const joueur of match.joueurs) {
      this.partieParSocket.delete(joueur.socketId);
    }
  }
}

export default GestionnaireParties;
