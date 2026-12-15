const config = require('./config');

class Joueur {
  constructor(id, nom, equipe, baseX, baseY) {
    this.id = id;
    this.nom = nom;
    this.equipe = equipe; // 'orange' ou 'bleu' (couleur des bombes aussi)

    // Le joueur commence dans la base de son équipe
    this.baseX = baseX;
    this.baseY = baseY;
    this.x = baseX;
    this.y = baseY;
    this.direction = 'bas';

    this.vivant = true;
    this.rayon = config.RAYON_DEPART;
    this.nbBombesMax = config.BOMBES_DEPART;

    
    this.invincibleJusqua = 0;
    this.rapideJusqua = 0;
    this.reapparitionA = 0;
    this.dernierDeplacement = 0;
  }

  estInvincible() {
    return Date.now() < this.invincibleJusqua;
  }

  estRapide() {
    return Date.now() < this.rapideJusqua;
  }

  estDansSaBase() {
    return this.x === this.baseX && this.y === this.baseY;
  }

  // Le joueur doit attendre un peu entre deux déplacements
  // Avec le bonus vitesse, il attend 2 fois moins longtemps
  peutSeDeplacer() {
    let delai = config.DELAI_DEPLACEMENT;
    if (this.estRapide()) {
      delai = delai / 2;
    }
    return this.vivant && Date.now() - this.dernierDeplacement >= delai;
  }

  deplacerVers(x, y) {
    this.x = x;
    this.y = y;
    this.dernierDeplacement = Date.now();
  }

  // Le joueur disparaît de la grille et reviendra plus tard
  mourir() {
    this.vivant = false;
    this.x = null;
    this.y = null;
    this.reapparitionA = Date.now() + config.DELAI_REAPPARITION;
  }

  // Le joueur revient dans sa base et est invincible quelques secondes
  reapparaitre() {
    this.vivant = true;
    this.x = this.baseX;
    this.y = this.baseY;
    this.invincibleJusqua = Date.now() + config.DUREE_INVINCIBLE_REAPPARITION;
  }
}

module.exports = Joueur;
