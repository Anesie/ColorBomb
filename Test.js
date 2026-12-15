const Plateau = require('./game/Plateau');
const p = new Plateau(5, 3);
/*console.log(p.largeur, p.hauteur);
console.log(p.grille.length);     // nombre de lignes : doit afficher 3
console.log(p.grille[0].length);  // nombre de colonnes : doit afficher 5
console.log(p.grille);            // doit afficher 3 lignes de 5 zéros
*/

p.grille[2][4] = 9;            // ligne 2, colonne 4 (le coin en bas à droite)
console.log(p.getCase(4, 2));  // doit afficher 9
console.log(p.getCase(0, 0));  // doit afficher 0
estDansLaGrille(p.estDansLaGrille(0,0));
