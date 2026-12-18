// Petit test à lancer avec : node test.js
// On raccourcit les délais pour ne pas attendre trop longtemps.
import config from './game/config.js';
import Partie from './game/partie.js';

config.DELAI_EXPLOSION = 300;
config.DELAI_REAPPARITION = 300;
config.DELAI_DEPLACEMENT = 0;

const partie = new Partie(1);
partie.ajouterJoueur(1, 'Alice', 'orange');
partie.ajouterJoueur(2, 'Bob', 'bleu');
partie.demarrer();

console.log('Bombe dans la base ?', partie.poserBombe(1));          // false
console.log('Aller à droite ?', partie.deplacer(1, 'droite'));       // true
console.log('Revenir dans la base ?', partie.deplacer(1, 'gauche')); // false
console.log('Poser une bombe ?', partie.poserBombe(1));              // true
console.log('Deuxième bombe ?', partie.poserBombe(1));               // false

setTimeout(() => {
  const alice = partie.getJoueur(1);
  console.log('Alice vivante après explosion ?', alice.vivant);      // false
  console.log('Scores :', partie.calculerScores());
}, 400);

setTimeout(() => {
  const alice = partie.getJoueur(1);
  console.log('Alice revenue dans sa base ?', alice.vivant, alice.x, alice.y);
  console.log('Alice invincible ?', alice.estInvincible());
  partie.arreter();
}, 800);
