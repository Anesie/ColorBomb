
import config from './config.js';
import { Plateau, CASE } from './plateau.js';
import Joueur from './joueur.js';
import Bombe from './bombe.js';


// Comment chaque direction change la position
const MOUVEMENTS = {
  haut: { dx: 0, dy: -1 },
  bas: { dx: 0, dy: 1 },
  gauche: { dx: -1, dy: 0 },
  droite: { dx: 1, dy: 0 },
};

class Partie {
<<<<<<< HEAD
  // Grille avec dimensions impaires
  constructor(niveau = 1, largeur = 13, hauteur = 11) {
    this.plateau = new Plateau(largeur, hauteur);

    // Une base par équipe => dans deux coins opposés
=======
  // Une grille avec des dimensions impaires marche mieux (ex. 13 x 11)
  constructor(niveau = 1, largeur = 13, hauteur = 11) {
    this.plateau = new Plateau(largeur, hauteur);

    // Une base par équipe, dans deux coins opposés
>>>>>>> b895a26894dacc9be4f9b22bb51161c68a5402f1
    this.plateau.placerBase('orange', 0, 0);
    this.plateau.placerBase('bleu', largeur - 1, hauteur - 1);
    this.plateau.genererNiveau(niveau);

    this.joueurs = [];
    this.bombes = [];
    this.enCours = false;
    this.finA = null;
    this.intervalle = null;
  }

  // ---------- Joueurs ----------


  ajouterJoueur(id, nom, equipe) {
    const base = this.plateau.bases[equipe];
    if (!base) {
      return null; // équipe inconnue

    }
    const joueur = new Joueur(id, nom, equipe, base.x, base.y);
    this.joueurs.push(joueur);
    return joueur;
  }

  getJoueur(id) {
    return this.joueurs.find((j) => j.id === id);
  }


  // ---------- Début et fin ----------


  demarrer() {
    this.enCours = true;
    this.finA = Date.now() + config.DUREE_PARTIE;

    // Toutes les 50 ms, on vérifie les bombes, les réapparitions et le chrono
    this.intervalle = setInterval(() => this.mettreAJour(), 50);
  }

  arreter() {
    this.enCours = false;
    clearInterval(this.intervalle);
  }

  tempsRestant() {
    if (!this.enCours) {
      return 0;
    }
    return Math.max(0, this.finA - Date.now());
  }

  // ---------- Actions des joueurs ----------

  // direction : 'haut', 'bas', 'gauche' ou 'droite'
  deplacer(idJoueur, direction) {
    const joueur = this.getJoueur(idJoueur);
    const mouvement = MOUVEMENTS[direction];
    if (!this.enCours || !joueur || !mouvement || !joueur.peutSeDeplacer()) {
      return false;
    }

    // Le joueur se tourne même s'il ne peut pas avancer
    joueur.direction = direction;

    const x = joueur.x + mouvement.dx;
    const y = joueur.y + mouvement.dy;

    // Mur, mur cassable, base ou hors grille : il reste sur place
    if (!this.plateau.estAccessible(x, y)) {
      return false;
    }

    joueur.deplacerVers(x, y);

    // S'il y a un bonus sur la case, le joueur le ramasse et il disparaît
    const c = this.plateau.getCase(x, y);
    if (c.bonus !== null) {
      c.bonus.appliquer(joueur);
      c.bonus = null;
    }
    return true;
  }

  poserBombe(idJoueur) {
    const joueur = this.getJoueur(idJoueur);
    if (!this.enCours || !joueur || !joueur.vivant) {
      return false;
    }
    if (joueur.estDansSaBase()) {
      return false; // interdit de poser une bombe dans sa base
    }
    if (this.bombeSur(joueur.x, joueur.y)) {
      return false; // il y a déjà une bombe sur cette case
    }
    if (this.nbBombesDe(joueur) >= joueur.nbBombesMax) {
      return false; // le joueur a déjà posé le maximum de bombes
    }

    this.bombes.push(new Bombe(joueur));
    return true;
  }

  bombeSur(x, y) {
    return this.bombes.some((b) => b.x === x && b.y === y);
  }

  nbBombesDe(joueur) {
    return this.bombes.filter((b) => b.joueur === joueur).length;
  }


  // ---------- Ce qui se passe tout seul avec le temps ----------

  mettreAJour() {
    if (!this.enCours) {
      return;
    }

    // 1. Les bombes dont le temps est écoulé explosent
    for (const bombe of [...this.bombes]) {
      if (bombe.doitExploser()) {
        this.exploser(bombe);
      }
    }

    // 2. Les joueurs morts depuis assez longtemps reviennent dans leur base
    for (const joueur of this.joueurs) {
      if (!joueur.vivant && Date.now() >= joueur.reapparitionA) {
        joueur.reapparaitre();
      }
    }

    // 3. Fin de la partie quand le temps est écoulé
    if (Date.now() >= this.finA) {
      this.arreter();
    }
  }

  exploser(bombe) {
    // On enlève la bombe de la liste
    this.bombes = this.bombes.filter((b) => b !== bombe);

    for (const position of bombe.casesTouchees(this.plateau)) {
      const c = this.plateau.getCase(position.x, position.y);

      // Mur cassable : il est détruit (et un bonus apparaît)
      if (c.type === CASE.MUR_CASSABLE) {
        this.plateau.detruireMur(position.x, position.y);
        continue;
      }

      // Case vide : elle prend la couleur de la bombe (les bases ne changent pas)
      this.plateau.colorier(position.x, position.y, bombe.couleur);

      // Les joueurs sur cette case meurent, sauf s'ils sont invincibles
      for (const joueur of this.joueurs) {
        const estSurLaCase = joueur.x === position.x && joueur.y === position.y;
        if (joueur.vivant && estSurLaCase && !joueur.estInvincible()) {
          joueur.mourir();
        }
      }
    }
  }

  // ---------- Résultats ----------
>>>>>>> b895a26894dacc9be4f9b22bb51161c68a5402f1

  calculerScores() {
    const comptage = this.plateau.compterCouleurs();
    const scores = {};
    for (const equipe of config.EQUIPES) {
      scores[equipe] = comptage[equipe] || 0;
    }
    return scores;
  }

  // Renvoie 'orange', 'bleu' ou 'egalite'
  getGagnant() {
    const scores = this.calculerScores();
    if (scores.orange > scores.bleu) return 'orange';
    if (scores.bleu > scores.orange) return 'bleu';
    return 'egalite';
  }

  // Tout l'état du jeu sous forme d'objet simple,
  // à envoyer aux navigateurs (partie multijoueur) ou à enregistrer (BDD)
  getEtat() {
    return {
      enCours: this.enCours,
      tempsRestant: this.tempsRestant(),
      scores: this.calculerScores(),
      grille: this.plateau.grille.map((ligne) =>
        ligne.map((c) => ({
          type: c.type,
          couleur: c.couleur,
          equipe: c.equipe,
          bonus: c.bonus ? c.bonus.type : null,
        }))
      ),
      joueurs: this.joueurs.map((j) => ({
        id: j.id,
        nom: j.nom,
        equipe: j.equipe,
        x: j.x,
        y: j.y,
        direction: j.direction,
        vivant: j.vivant,
        invincible: j.estInvincible(),
        rapide: j.estRapide(),
      })),
      bombes: this.bombes.map((b) => ({ x: b.x, y: b.y, couleur: b.couleur })),
    };
  }
}


export default Partie;

