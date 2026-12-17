// langue.js — traductions français / anglais
//
// La langue est choisie dans la page Options et enregistrée dans localStorage ('lang').
// À charger AVANT les autres scripts de la page.
//
// Dans le HTML :
//   <p data-i18n="cle">Texte français</p>        -> remplace le texte de l'élément
//   <div data-i18n-aria="cle" aria-label="…">     -> remplace l'aria-label
// Dans le JS :
//   t('cle')                    -> texte dans la langue choisie
//   t('cle', { nom: 'Ana' })    -> remplace {nom} dans le texte

const TRADUCTIONS = {
  fr: {
    // Titres des onglets
    titre_partie:    'Color Bombs - Partie',
    titre_options:   'Color Bombs - Options',
    titre_scores:    'Color Bombs - Scores',
    titre_connexion: 'Connexion',

    // Header (toutes les pages)
    accueil:     'Accueil',
    jouer:       'Play',      // texte d'origine du bouton (mettre 'Jouer' si on préfère)
    options:     'Options',
    scores:      'Scores',
    connexion:   'Connexion',
    deconnexion: 'Déconnexion',
    connecte:    'Connecté : {nom}',

    // Accueil
    apercu_jeu: "Aperçu du jeu : un joueur orange et un joueur bleu sautillent autour d'une bombe",

    // Options
    titre_page_options: 'Options',
    langue:             'Langue :',
    volume:             'Volume du son :',
    couper_son:         'Couper le son',
    remettre_son:       'Remettre le son',

    // Connexion
    identifiant:   'Identifiant :',
    mot_de_passe:  'Mot de passe :',
    creer_compte:  'Créer un nouveau compte',
    valider:       'Valider',
    erreur_reseau: 'Erreur réseau, veuillez réessayer.',
    err_requis:    'Identifiant et mot de passe requis',
    err_bdd:       'Base de données indisponible',
    err_incorrect: 'Identifiant ou mot de passe incorrect',
    err_existe:    "Ce nom d'utilisateur existe déjà",
    err_mdp:       'Le mot de passe doit contenir entre 6 et 72 caractères',
    err_serveur:   'Erreur serveur',

    // Scores
    meilleurs_joueurs: 'Meilleurs joueurs',
    rang:              'Rang',
    joueur:            'Joueur',
    score_total:       'Score total',
    victoires:         'Victoires',
    parties_jouees:    'Parties jouées',
    aucune_partie:     "Aucune partie jouée pour l'instant.",
    scores_erreur:     'Impossible de charger les scores.',

    // Partie
    choisis_equipe:   'Choisis ton équipe',
    equipe_orange:    'Équipe orange',
    equipe_bleu:      'Équipe bleue',
    preparation:      'Préparation de la partie…',
    temps_restant:    'Temps restant :',
    score_orange:     'Orange :',
    score_bleu:       'Bleu :',
    commandes_defaut: 'Flèches pour se déplacer, Espace pour poser une bombe',
    commandes:        '{p1} ({e1}) : {k1} — {p2} ({e2}) : {k2}',
    joueur1:          'Joueur 1',
    joueur2:          'Joueur 2',
    orange:           'orange',
    bleu:             'bleu',
    touche_espace:    'Espace',
    touche_entree:    'Entrée',
    bonus_rayon:      'Rayon +1',
    bonus_bombe:      'Bombe +1',
    bonus_vitesse:    'Vitesse',
    bonus_invincible: 'Invincible',
    rejouer:          'Rejouer',
    voir_scores:      'Voir les scores',
    detail_scores:    '{orange} case(s) orange contre {bleu} case(s) bleue(s)',
    egalite:          'Égalité ! {detail}',
    gagne_orange:     "L'équipe orange gagne ! {detail}",
    gagne_bleu:       "L'équipe bleue gagne ! {detail}",
    score_enregistre: 'Score enregistré : {n} cases',
    score_echec:      "Le score n'a pas pu être enregistré.",
    score_echec_reseau: "Le score n'a pas pu être enregistré (erreur réseau).",
  },

  en: {
    titre_partie:    'Color Bombs - Game',
    titre_options:   'Color Bombs - Settings',
    titre_scores:    'Color Bombs - Scores',
    titre_connexion: 'Log in',

    accueil:     'Home',
    jouer:       'Play',
    options:     'Settings',
    scores:      'Scores',
    connexion:   'Log in',
    deconnexion: 'Log out',
    connecte:    'Logged in: {nom}',

    apercu_jeu: 'Game preview: an orange player and a blue player hopping around a bomb',

    titre_page_options: 'Settings',
    langue:             'Language:',
    volume:             'Sound volume:',
    couper_son:         'Mute',
    remettre_son:       'Unmute',

    identifiant:   'Username:',
    mot_de_passe:  'Password:',
    creer_compte:  'Create a new account',
    valider:       'Submit',
    erreur_reseau: 'Network error, please try again.',
    err_requis:    'Username and password are required',
    err_bdd:       'Database unavailable',
    err_incorrect: 'Incorrect username or password',
    err_existe:    'This username is already taken',
    err_mdp:       'Password must be between 6 and 72 characters',
    err_serveur:   'Server error',

    meilleurs_joueurs: 'Top players',
    rang:              'Rank',
    joueur:            'Player',
    score_total:       'Total score',
    victoires:         'Wins',
    parties_jouees:    'Games played',
    aucune_partie:     'No games played yet.',
    scores_erreur:     'Unable to load the scores.',

    choisis_equipe:   'Choose your team',
    equipe_orange:    'Orange team',
    equipe_bleu:      'Blue team',
    preparation:      'Getting the game ready…',
    temps_restant:    'Time left:',
    score_orange:     'Orange:',
    score_bleu:       'Blue:',
    commandes_defaut: 'Arrow keys to move, Space to drop a bomb',
    commandes:        '{p1} ({e1}): {k1} — {p2} ({e2}): {k2}',
    joueur1:          'Player 1',
    joueur2:          'Player 2',
    orange:           'orange',
    bleu:             'blue',
    touche_espace:    'Space',
    touche_entree:    'Enter',
    bonus_rayon:      'Range +1',
    bonus_bombe:      'Bomb +1',
    bonus_vitesse:    'Speed',
    bonus_invincible: 'Invincible',
    rejouer:          'Play again',
    voir_scores:      'See scores',
    detail_scores:    '{orange} orange tile(s) vs {bleu} blue tile(s)',
    egalite:          "It's a draw! {detail}",
    gagne_orange:     'Orange team wins! {detail}',
    gagne_bleu:       'Blue team wins! {detail}',
    score_enregistre: 'Score saved: {n} tiles',
    score_echec:      'The score could not be saved.',
    score_echec_reseau: 'The score could not be saved (network error).',
  },
};

// Langue choisie (français par défaut, ou si la valeur enregistrée est inconnue)
const langue = TRADUCTIONS[localStorage.getItem('lang')] ? localStorage.getItem('lang') : 'fr';

// Texte traduit ; si la clé manque en anglais, on affiche le français
function t(cle, valeurs = {}) {
  let texte = TRADUCTIONS[langue][cle] ?? TRADUCTIONS.fr[cle] ?? cle;
  for (const [nom, valeur] of Object.entries(valeurs)) {
    texte = texte.replaceAll('{' + nom + '}', valeur);
  }
  return texte;
}

// Le serveur renvoie ses erreurs en français : on traduit celles qu'on connaît,
// les autres sont affichées telles quelles
const ERREURS_SERVEUR = {
  'Identifiant et mot de passe requis': 'err_requis',
  'Base de données indisponible': 'err_bdd',
  'Identifiant ou mot de passe incorrect': 'err_incorrect',
  "Ce nom d'utilisateur existe déjà": 'err_existe',
  'Le mot de passe doit contenir entre 6 et 72 caractères': 'err_mdp',
  'Erreur serveur': 'err_serveur',
};

function traduireErreurServeur(message) {
  return ERREURS_SERVEUR[message] ? t(ERREURS_SERVEUR[message]) : message;
}

// Traduit tous les éléments marqués dans la page
function traduirePage() {
  document.documentElement.lang = langue;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
}

traduirePage();
