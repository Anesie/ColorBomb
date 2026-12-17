<<<<<<< HEAD
/*const Plateau = require('./game/Plateau');
const p = new Plateau(5, 3);
/*console.log(p.largeur, p.hauteur);
console.log(p.grille.length);     // nombre de lignes : doit afficher 3
console.log(p.grille[0].length);  // nombre de colonnes : doit afficher 5
console.log(p.grille);            // doit afficher 3 lignes de 5 zéros


p.grille[2][4] = 9;            // ligne 2, colonne 4 (le coin en bas à droite)
console.log(p.getCase(4, 2));  // doit afficher 9
console.log(p.getCase(0, 0));  // doit afficher 0
estDansLaGrille(p.estDansLaGrille(0,0));
*/


const config = require('./game/config');
=======
// Petit test à lancer avec : node test.js
// On raccourcit les délais pour ne pas attendre trop longtemps.
import config from './game/config.js';
import Partie from './game/partie.js';

>>>>>>> b895a26894dacc9be4f9b22bb51161c68a5402f1
config.DELAI_EXPLOSION = 300;
config.DELAI_REAPPARITION = 300;
config.DELAI_DEPLACEMENT = 0;

<<<<<<< HEAD
const Partie = require('./game/partie');

=======
>>>>>>> b895a26894dacc9be4f9b22bb51161c68a5402f1
const partie = new Partie(1);
partie.ajouterJoueur(1, 'Alice', 'orange');
partie.ajouterJoueur(2, 'Bob', 'bleu');
partie.demarrer();

<<<<<<< HEAD
console.log('Bombe dans la base ?', partie.poserBombe(1));
console.log('Aller à droite ?', partie.deplacer(1, 'droite'));
console.log('Revenir dans la base ?', partie.deplacer(1, 'gauche'));
console.log('Poser une bombe ?', partie.poserBombe(1));
console.log('Deuxième bombe ?', partie.poserBombe(1));

setTimeout(() => {
  const alice = partie.getJoueur(1);
  console.log('Alice vivante après explosion ?', alice.vivant);   
=======
console.log('Bombe dans la base ?', partie.poserBombe(1));          // false
console.log('Aller à droite ?', partie.deplacer(1, 'droite'));       // true
console.log('Revenir dans la base ?', partie.deplacer(1, 'gauche')); // false
console.log('Poser une bombe ?', partie.poserBombe(1));              // true
console.log('Deuxième bombe ?', partie.poserBombe(1));               // false

setTimeout(() => {
  const alice = partie.getJoueur(1);
  console.log('Alice vivante après explosion ?', alice.vivant);      // false
>>>>>>> b895a26894dacc9be4f9b22bb51161c68a5402f1
  console.log('Scores :', partie.calculerScores());
}, 400);

setTimeout(() => {
  const alice = partie.getJoueur(1);
  console.log('Alice revenue dans sa base ?', alice.vivant, alice.x, alice.y);
  console.log('Alice invincible ?', alice.estInvincible());
  partie.arreter();
}, 800);
