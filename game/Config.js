
// Les durées sont en millisecondes (1000 ms = 1 seconde).

export default {
  DUREE_PARTIE: 90 * 1000,                 // 1 min 30 s
  DELAI_EXPLOSION: 3 * 1000,               // une bombe explose 3 s après avoir été posée
  DELAI_REAPPARITION: 3 * 1000,            // un joueur mort revient dans sa base 3 s plus tard
  DUREE_INVINCIBLE_REAPPARITION: 3 * 1000, // invincible 3 s après être revenu
  DUREE_BONUS: 10 * 1000,                  // durée des bonus "invincible" et "vitesse"
  DELAI_DEPLACEMENT: 200,                  // temps minimum entre 2 déplacements (vitesse normale)
  RAYON_DEPART: 1,                         // rayon d'explosion au début
  BOMBES_DEPART: 1,                        // nombre de bombes posables en même temps au début
  EQUIPES: ['orange', 'bleu'],             // couleurs visibles

};
