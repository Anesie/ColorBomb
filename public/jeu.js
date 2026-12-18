// jeu.js — maquette jouable de Color Bombs
// Mode local : 2 joueurs sur le même clavier, avec la vraie logique du jeu (game/Partie.js).
//
// Plus tard, en multijoueur, l'état viendra du serveur (socket.io…) au lieu de `partie.getEtat()`,
// mais la fonction afficher(etat) pourra rester la même.

import Partie from '/game/Partie.js';

// ---------- Touches ----------

// Touches du joueur 1 par défaut (les mêmes que dans Models/users.js)
const TOUCHES_DEFAUT  = { up: 'z', down: 's', left: 'q', right: 'd', bomb: ' ' };
// Touches du joueur 2 (même clavier)
const TOUCHES_JOUEUR2 = { up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright', bomb: 'enter' };
const DIRECTIONS = { up: 'haut', down: 'bas', left: 'gauche', right: 'droite' };

// Icônes des 4 bonus de game/Bonus.js
// (t() vient de langue.js, chargé avant ce fichier)
const BONUS = {
  rayon:      { icone: '+', nom: t('bonus_rayon') },
  bombe:      { icone: 'B', nom: t('bonus_bombe') },
  vitesse:    { icone: '»', nom: t('bonus_vitesse') },
  invincible: { icone: '★', nom: t('bonus_invincible') },
};

// Type de case (game/Plateau.js) -> classe CSS
const CLASSE_CASE = { vide: 'floor', mur: 'pillar', mur_cassable: 'block', base: 'base' };

// ---------- Éléments de la page ----------

const $ = (id) => document.getElementById(id);
const ecranChoix    = $('choix-equipe');
const ecranPartie   = $('partie');
const ecranResultat = $('resultat');
const grilleEl      = $('grille');

// ---------- État de la page ----------

let partie = null;
let joueurs = [];                      // [{ id, touches }]
const touchesEnfoncees = new Set();
let cases = [];                        // une <div> par case, dans l'ordre y * largeur + x
let calqueEntites = null;              // joueurs, bombes, explosions au-dessus de la grille
const entites = new Map();             // clé -> <div>, pour ne pas recréer les éléments à chaque image
let explosions = [];                   // [{ x, y, fin }]
const derniersPas = new Map();         // id joueur -> { x, y, marcheJusqua }

// ---------- Démarrage ----------

$('btn-orange').addEventListener('click', () => lancer('orange'));
$('btn-bleu').addEventListener('click', () => lancer('bleu'));

// Pseudo du joueur connecté + ses touches enregistrées dans les options
async function chargerJoueur() {
  let pseudo = t('joueur1');
  let touches = TOUCHES_DEFAUT;
  try {
    const res = await fetch('/api/user');
    if (res.ok) pseudo = (await res.json()).username;
  } catch { /* pas grave : on garde "Joueur 1" */ }
  try {
    const res = await fetch('/api/me/settings');
    if (res.ok) touches = { ...TOUCHES_DEFAUT, ...(await res.json()) };
  } catch { /* pas grave : touches par défaut */ }

  for (const nom in touches) touches[nom] = String(touches[nom]).toLowerCase();
  return { pseudo, touches };
}

async function lancer(monEquipe) {
  if (partie) return;
  const autreEquipe = monEquipe === 'orange' ? 'bleu' : 'orange';
  $('attente').textContent = t('preparation');
  document.activeElement?.blur();

  const { pseudo, touches } = await chargerJoueur();

  partie = new Partie(1);

  // On note les cases touchées par chaque explosion pour les animer.
  // (à faire AVANT l'explosion : ensuite les murs cassables ont disparu)
  const exploserOriginal = partie.exploser.bind(partie);
  partie.exploser = (bombe) => {
    const fin = performance.now() + 500;
    for (const c of bombe.casesTouchees(partie.plateau)) {
      explosions.push({ x: c.x, y: c.y, fin, id: `${c.x},${c.y},${fin}` });
    }
    exploserOriginal(bombe);
  };

  partie.ajouterJoueur(1, pseudo, monEquipe);
  partie.ajouterJoueur(2, t('joueur2'), autreEquipe);
  joueurs = [
    { id: 1, touches },
    { id: 2, touches: TOUCHES_JOUEUR2 },
  ];

  construireGrille(partie.plateau.largeur, partie.plateau.hauteur);
  afficherCommandes(pseudo, monEquipe, touches, autreEquipe);

  ecranChoix.hidden = true;
  ecranPartie.hidden = false;

  partie.demarrer();
  requestAnimationFrame(boucle);
}

// ---------- Clavier ----------

function estUneToucheDuJeu(touche) {
  return joueurs.some((j) => Object.values(j.touches).includes(touche));
}

document.addEventListener('keydown', (e) => {
  if (!partie || !partie.enCours) return;
  const touche = e.key.toLowerCase();
  if (!estUneToucheDuJeu(touche)) return;

  e.preventDefault(); // pas de défilement de la page avec les flèches / Espace
  touchesEnfoncees.add(touche);
  if (e.repeat) return;

  for (const j of joueurs) {
    if (j.touches.bomb === touche) partie.poserBombe(j.id);
    for (const [nom, direction] of Object.entries(DIRECTIONS)) {
      if (j.touches[nom] === touche) partie.deplacer(j.id, direction);
    }
  }
});

document.addEventListener('keyup', (e) => touchesEnfoncees.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => touchesEnfoncees.clear());

// Touche maintenue = le joueur continue d'avancer
// (Partie limite déjà la vitesse avec DELAI_DEPLACEMENT)
function deplacerSelonTouches() {
  for (const j of joueurs) {
    for (const [nom, direction] of Object.entries(DIRECTIONS)) {
      if (touchesEnfoncees.has(j.touches[nom])) {
        partie.deplacer(j.id, direction);
        break;
      }
    }
  }
}

// ---------- Boucle de jeu ----------

function boucle() {
  deplacerSelonTouches();
  const etat = partie.getEtat();
  afficher(etat);

  if (etat.enCours) {
    requestAnimationFrame(boucle);
  } else {
    afficherResultat();
  }
}

// ---------- Affichage ----------

function construireGrille(largeur, hauteur) {
  // La taille de la grille vient du jeu (13 x 11), pas du CSS
  ecranPartie.style.setProperty('--cols', largeur);
  ecranPartie.style.setProperty('--rows', hauteur);

  grilleEl.className = 'board';
  grilleEl.replaceChildren();
  cases = [];
  for (let i = 0; i < largeur * hauteur; i++) {
    const div = document.createElement('div');
    grilleEl.append(div);
    cases.push(div);
  }

  calqueEntites = document.createElement('div');
  calqueEntites.className = 'entities';
  grilleEl.append(calqueEntites);
}

function afficher(etat) {
  const largeur = etat.grille[0].length;

  // 1. Les cases
  etat.grille.forEach((ligne, y) => {
    ligne.forEach((c, x) => {
      const div = cases[y * largeur + x];

      let classe = 'tile ' + CLASSE_CASE[c.type];
      if (c.type === 'base') classe += ' base-' + c.equipe;
      if (c.couleur) classe += ' couleur-' + c.couleur;
      if (div.className !== classe) div.className = classe;

      const bonus = c.bonus || '';
      if (div.dataset.bonus !== bonus) {
        div.dataset.bonus = bonus;
        div.replaceChildren();
        if (bonus) {
          const span = document.createElement('span');
          span.className = 'bonus bonus-' + bonus;
          span.textContent = BONUS[bonus].icone;
          span.title = BONUS[bonus].nom;
          div.append(span);
        }
      }
    });
  });

  // 2. Bombes, explosions, joueurs
  const maintenant = performance.now();
  explosions = explosions.filter((e) => e.fin > maintenant);

  const liste = [];
  for (const b of etat.bombes) {
    liste.push({ cle: `bombe ${b.x},${b.y}`, classe: `entity bomb ${b.couleur}`, x: b.x, y: b.y });
  }
  for (const e of explosions) {
    liste.push({ cle: 'explosion ' + e.id, classe: 'entity explosion', x: e.x, y: e.y });
  }
  for (const j of etat.joueurs) {
    if (!j.vivant) continue;
    let classe = `entity player ${j.equipe} ${j.direction}`;
    if (enTrainDeMarcher(j, maintenant)) classe += ' marche';
    if (j.invincible) classe += ' invincible';
    if (j.id === 1) classe += ' moi';
    liste.push({ cle: 'joueur ' + j.id, classe, x: j.x, y: j.y, titre: j.nom });
  }
  synchroniserEntites(liste);

  // 3. Chrono et scores
  $('chrono').textContent = formaterTemps(etat.tempsRestant);
  $('score-orange').textContent = etat.scores.orange;
  $('score-bleu').textContent = etat.scores.bleu;
}

// Le joueur garde le sprite "marche" un court instant après chaque pas
function enTrainDeMarcher(j, maintenant) {
  const avant = derniersPas.get(j.id);
  if (!avant || avant.x !== j.x || avant.y !== j.y) {
    derniersPas.set(j.id, { x: j.x, y: j.y, marcheJusqua: avant ? maintenant + 220 : 0 });
    return Boolean(avant);
  }
  return maintenant < avant.marcheJusqua;
}

// Crée, met à jour ou supprime les éléments, sans tout recréer à chaque image
// (sinon les animations CSS / SVG redémarreraient en boucle)
function synchroniserEntites(liste) {
  const vues = new Set();
  for (const e of liste) {
    let div = entites.get(e.cle);
    if (!div) {
      div = document.createElement('div');
      entites.set(e.cle, div);
      calqueEntites.append(div);
    }
    if (div.className !== e.classe) div.className = e.classe;
    div.style.setProperty('--x', e.x);
    div.style.setProperty('--y', e.y);
    if (e.titre) div.title = e.titre;
    vues.add(e.cle);
  }
  for (const [cle, div] of entites) {
    if (!vues.has(cle)) {
      div.remove();
      entites.delete(cle);
    }
  }
}

function formaterTemps(ms) {
  const secondes = Math.ceil(ms / 1000);
  return `${Math.floor(secondes / 60)}:${String(secondes % 60).padStart(2, '0')}`;
}

function nomTouche(touche) {
  const noms = { ' ': t('touche_espace'), enter: t('touche_entree'), arrowup: '↑', arrowdown: '↓', arrowleft: '←', arrowright: '→' };
  return noms[touche] ?? touche.toUpperCase();
}

function afficherCommandes(pseudo, monEquipe, touches, autreEquipe) {
  const decrire = (k) =>
    `${nomTouche(k.up)} ${nomTouche(k.left)} ${nomTouche(k.down)} ${nomTouche(k.right)} + ${nomTouche(k.bomb)}`;
  document.querySelector('.commandes').textContent = t('commandes', {
    p1: pseudo,       e1: t(monEquipe),   k1: decrire(touches),
    p2: t('joueur2'), e2: t(autreEquipe), k2: decrire(TOUCHES_JOUEUR2),
  });
}

function afficherResultat() {
  const scores = partie.calculerScores();
  const gagnant = partie.getGagnant();
  const detail = t('detail_scores', { orange: scores.orange, bleu: scores.bleu });

  $('texte-gagnant').textContent =
    gagnant === 'egalite' ? t('egalite', { detail }) : t('gagne_' + gagnant, { detail });
  $('texte-gagnant').className = 'page-title gagnant-' + gagnant;
  ecranResultat.hidden = false;
  touchesEnfoncees.clear();
    enregistrerResultat(gagnant, scores);
    
    // Envoie le résultat au serveur pour l'enregistrer dans les stats du joueur
    async function enregistrerResultat(gagnant, scores) {
      const monEquipe = partie.getJoueur(1).equipe;

      let resultat = 'defaite';
      if (gagnant === 'egalite') resultat = 'egalite';
      if (gagnant === monEquipe) resultat = 'victoire';

      // Message affiché sous le résultat
      const message = document.createElement('p');
      $('texte-gagnant').after(message);

      try {
        const res = await fetch('/api/me/result', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ resultat: resultat, score: scores[monEquipe] }),
        });
        message.textContent = res.ok
          ? t('score_enregistre', { n: scores[monEquipe] })
          : t('score_echec');
      } catch {
        message.textContent = t('score_echec_reseau');
      }
    }
}
