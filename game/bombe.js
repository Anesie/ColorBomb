const config = require('./config');
const { CASE } = require('./plateau');

// Les 4 directions de l'explosion : haut, bas, gauche, droite
const DIRECTIONS = [
  { dx: 0, dy: -1 },
  { dx: 0, dy: 1 },
  { dx: -1, dy: 0 },
  { dx: 1, dy: 0 },
];

class Bombe {
  constructor(joueur) {
    // La bombe se pose sur la case du joueur
    this.x = joueur.x;
    this.y = joueur.y;
    this.joueur = joueur;
    this.couleur = joueur.equipe;
    this.rayon = joueur.rayon;
    this.explosionA = Date.now() + config.DELAI_EXPLOSION;
  }

  doitExploser() {
    return Date.now() >= this.explosionA;
  }

  // Renvoie la liste des cases touchées par l'explosion.
  // L'explosion part dans les 4 directions et s'arrête :
  //  - au bord de la grille ou sur un mur incassable (non touché)
  //  - sur un mur cassable (touché, puis on s'arrête)
  casesTouchees(plateau) {
    const cases = [{ x: this.x, y: this.y }]; // la case de la bombe

    for (const dir of DIRECTIONS) {
      for (let i = 1; i <= this.rayon; i++) {
        const x = this.x + dir.dx * i;
        const y = this.y + dir.dy * i;
        const c = plateau.getCase(x, y);

        if (c === null || c.type === CASE.MUR) {
          break;
        }
        cases.push({ x: x, y: y });
        if (c.type === CASE.MUR_CASSABLE) {
          break;
        }
      }
    }

    return cases;
  }
}

module.exports = Bombe;
