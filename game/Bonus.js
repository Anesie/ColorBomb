const config = require('./config');

// Les 4 types de bonus possibles
const TYPES_BONUS = ['rayon', 'invincible', 'vitesse', 'bombe'];

class Bonus {
  constructor(type) {
    this.type = type; // 'rayon', 'invincible', 'vitesse' ou 'bombe'
  }

  // Crée un bonus d'un type choisi au hasard
  static aleatoire() {
    const index = Math.floor(Math.random() * TYPES_BONUS.length);
    return new Bonus(TYPES_BONUS[index]);
  }

  // Donne l'effet du bonus au joueur qui l'a ramassé
  appliquer(joueur) {
    const maintenant = Date.now();

    if (this.type === 'rayon') {
      // Bonus 1 : le rayon d'explosion augmente de 1
      joueur.rayon = joueur.rayon + 1;
    } else if (this.type === 'invincible') {
      // Bonus 2 : ne peut pas mourir pendant 10 s
      joueur.invincibleJusqua = maintenant + config.DUREE_BONUS;
    } else if (this.type === 'vitesse') {
      // Bonus 3 : se déplace 2 fois plus vite pendant 10 s
      joueur.rapideJusqua = maintenant + config.DUREE_BONUS;
    } else if (this.type === 'bombe') {
      // Bonus 4 : peut poser une bombe de plus en même temps
      joueur.nbBombesMax = joueur.nbBombesMax + 1;
    }
  }
}

module.exports = Bonus;
