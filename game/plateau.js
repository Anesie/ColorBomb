const Bonus = require('./bonus');

// Les types de case possibles
const CASE = {
  VIDE: 'vide',
  MUR: 'mur',
  MUR_CASSABLE: 'mur_cassable',
  BASE: 'base',
};

class Plateau {
  constructor(largeur, hauteur) {
    this.largeur = largeur;
    this.hauteur = hauteur;

    // grille[y][x] : y = numéro de ligne et x = numéro de colonne.
    this.grille = Array.from({ length: hauteur }, () =>
      Array.from({ length: largeur }, () => ({
        type: CASE.VIDE,
        couleur: null, // 'orange', 'bleu' en fonction de l'équipe ou null si pas encore coloriée
        equipe: null,  // seulement pour une base : l'équipe à qui elle appartient
        bonus: null,   // un objet Bonus, ou null s'il n'y en a pas
      }))
    );

    // Position de la base de chaque équipe
    this.bases = {};
  }

  // Vrai si (x, y) est à l'intérieur de la grille, faux sinon
  estDansLaGrille(x, y) {
    return x >= 0 && x < this.largeur && y >= 0 && y < this.hauteur;
  }

  // Renvoie la case (x, y) ou null si elle est hors de la grille
  getCase(x, y) {
    if (!this.estDansLaGrille(x, y)) {
      return null;
    }
    return this.grille[y][x];
  }

  // Place la base d'une équipe sur la case (x, y)
  placerBase(equipe, x, y) {
    const c = this.getCase(x, y);
    c.type = CASE.BASE;
    c.equipe = equipe;
    this.bases[equipe] = { x: x, y: y };
  }

  // Vrai si la case est à 2 cases ou moins d'une base
  estPresDUneBase(x, y) {
    for (const equipe in this.bases) {
      const base = this.bases[equipe];
      const distance = Math.abs(base.x - x) + Math.abs(base.y - y);
      if (distance <= 2) {
        return true;
      }
    }
    return false;
  }

  // Remplit la grille avec des obstacles.
  // Plus le niveau est élevé => plus il y a de murs cassables.
  genererNiveau(niveau) {
    const probabilite = Math.min(niveau * 0.1, 0.6);

    for (let y = 0; y < this.hauteur; y++) {
      for (let x = 0; x < this.largeur; x++) {
        const c = this.grille[y][x];

        if (c.type === CASE.BASE) {
          continue;
        }

        if (x % 2 === 1 && y % 2 === 1) {
          // Un mur incassable une case sur deux
          c.type = CASE.MUR;
        } else if (!this.estPresDUneBase(x, y) && Math.random() < probabilite) {
          c.type = CASE.MUR_CASSABLE;
        }
      }
    }
  }

  // Un joueur peut aller sur une case seulement si elle est vide
  // => pas un mur ni un mur cassable ni une base
  estAccessible(x, y) {
    const c = this.getCase(x, y);
    return c !== null && c.type === CASE.VIDE;
  }

  // Colorie une case
    //Les murs et les bases ne sont jamais coloriés
  colorier(x, y, couleur) {
    const c = this.getCase(x, y);
    if (c !== null && c.type === CASE.VIDE) {
      c.couleur = couleur;
    }
  }

  // Détruit un mur cassable et fait apparaître un bonus aléatoire à sa place
  detruireMur(x, y) {
    const c = this.getCase(x, y);
    if (c !== null && c.type === CASE.MUR_CASSABLE) {
      c.type = CASE.VIDE;
      c.bonus = Bonus.aleatoire();
    }
  }

  // Compte les cases de chaque couleur
  compterCouleurs() {
    const scores = {};
    for (let y = 0; y < this.hauteur; y++) {
      for (let x = 0; x < this.largeur; x++) {
        const couleur = this.grille[y][x].couleur;
        if (couleur !== null) {
          scores[couleur] = (scores[couleur] || 0) + 1;
        }
      }
    }
    return scores;
  }
}

module.exports = { Plateau, CASE };
