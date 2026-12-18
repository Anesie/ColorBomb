// Le serveur est l'autorité sur la partie ; ce fichier ne fait que transmettre les
// commandes du joueur et afficher les états reçus.

const socket = io();

// Tous les joueurs jouent avec les flèches + Espace
const TOUCHES_DEFAUT = { up: 'arrowup', down: 'arrowdown', left: 'arrowleft', right: 'arrowright', bomb: ' ' };
const DIRECTIONS = { up: 'haut', down: 'bas', left: 'gauche', right: 'droite' };

// Icônes des 4 bonus de game/Bonus.js
// (t() vient de langue.js, chargé avant ce fichier)
const BONUS = {
  rayon:      { icone: '+', nom: t('bonus_rayon') },
  bombe:      { icone: 'B', nom: t('bonus_bombe') },
  vitesse:    { icone: '»', nom: t('bonus_vitesse') },
  invincible: { icone: '★', nom: t('bonus_invincible') },
};
const CLASSE_CASE = { vide: 'floor', mur: 'pillar', mur_cassable: 'block', base: 'base' };

const $ = (id) => document.getElementById(id);
const ecranChoix = $('choix-equipe');
const ecranPartie = $('partie');
const ecranResultat = $('resultat');
const grilleEl = $('grille');

let monJoueurId = null;
let touches = { ...TOUCHES_DEFAUT };
let rechercheEnCours = false;
let partieEnCours = false;
let touchesEnfoncees = new Set();
let cases = [];
let calqueEntites = null;
let entites = new Map();
let derniersPas = new Map();

$('btn-orange').addEventListener('click', () => rejoindreFile('orange'));
$('btn-bleu').addEventListener('click', () => rejoindreFile('bleu'));
$('btn-annuler').addEventListener('click', () => {
  socket.emit('game:cancel');
});

socket.on('connect_error', (err) => {
  $('attente').textContent = err.message === 'Connexion requise'
    ? 'Connecte-toi pour jouer.'
    : 'Connexion au serveur impossible. Réessaie dans un instant.';
});

socket.on('disconnect', () => {
  if (partieEnCours) {
    $('attente').textContent = 'Connexion perdue. Recharge la page pour rejoindre une nouvelle partie.';
  }
});

socket.on('game:waiting', (message) => {
  rechercheEnCours = true;
  $('attente').textContent = message;
  $('btn-annuler').hidden = false;
});

socket.on('game:cancelled', () => {
  rechercheEnCours = false;
  $('attente').textContent = 'Recherche annulée.';
  $('btn-annuler').hidden = true;
  $('btn-orange').disabled = false;
  $('btn-bleu').disabled = false;
});

socket.on('game:error', (message) => {
  $('attente').textContent = message;
  rechercheEnCours = false;
  $('btn-annuler').hidden = true;
  $('btn-orange').disabled = false;
  $('btn-bleu').disabled = false;
});

socket.on('game:started', ({ joueurId, equipe }) => {
  monJoueurId = joueurId;
  partieEnCours = true;
  rechercheEnCours = false;
  ecranChoix.hidden = true;
  ecranPartie.hidden = false;
  $('btn-annuler').hidden = true;
  //afficherCommandes(equipe, touches);
});

socket.on('game:state', (etat) => {
  if (!cases.length) {
    construireGrille(etat.grille[0].length, etat.grille.length);
  }
  afficher(etat);
});

socket.on('game:finished', ({ gagnant, scores }) => afficherResultat(gagnant, scores));

socket.on('game:opponent-left', () => {
  partieEnCours = false;
  viderTouches();
  ecranPartie.hidden = true;
  ecranResultat.hidden = false;
  $('texte-gagnant').textContent = 'La partie est annulée : l’autre joueur s’est déconnecté.';
  $('texte-gagnant').className = 'page-title';
});

socket.on('game:save-error', (message) => {
  const notice = document.createElement('p');
  notice.textContent = message;
  $('texte-gagnant').after(notice);
});

async function rejoindreFile(equipe) {
  if (rechercheEnCours || partieEnCours) return;

  $('btn-orange').disabled = true;
  $('btn-bleu').disabled = true;
  $('attente').textContent = 'Connexion à la partie…';
  document.activeElement?.blur();
    touches = { ...TOUCHES_DEFAUT }; 
  socket.emit('game:join', { equipe });
}

async function chargerTouches() {
  let resultat = { ...TOUCHES_DEFAUT };
  try {
    const res = await fetch('/api/me/settings');
    if (res.ok) resultat = { ...resultat, ...(await res.json()) };
  } catch {
    $('attente').textContent = 'Impossible de charger tes touches. Les touches par défaut seront utilisées.';
  }

  for (const nom in resultat) {
    resultat[nom] = String(resultat[nom]).toLowerCase();
  }
  return resultat;
}

function directionPourTouche(touche) {
  for (const [nom, direction] of Object.entries(DIRECTIONS)) {
    if (touches[nom] === touche) return direction;
  }
  return null;
}

function emettreDirection() {
  let direction = null;
  for (const [nom, sens] of Object.entries(DIRECTIONS)) {
    if (touchesEnfoncees.has(touches[nom])) {
      direction = sens;
      break;
    }
  }
  socket.emit('game:input', direction);
}

document.addEventListener('keydown', (event) => {
  if (!partieEnCours) return;
  const touche = event.key.toLowerCase();
  const direction = directionPourTouche(touche);
  const estBombe = touches.bomb === touche;
  if (!direction && !estBombe) return;

  event.preventDefault();
  touchesEnfoncees.add(touche);
  if (event.repeat) return;

  if (direction) emettreDirection();
  if (estBombe) socket.emit('game:action', 'bombe');
});

document.addEventListener('keyup', (event) => {
  const touche = event.key.toLowerCase();
  if (!touchesEnfoncees.delete(touche) || !partieEnCours) return;
  if (directionPourTouche(touche)) emettreDirection();
});

window.addEventListener('blur', viderTouches);

function viderTouches() {
  const avaitUneDirection = [...touchesEnfoncees].some(directionPourTouche);
  touchesEnfoncees.clear();
  if (avaitUneDirection && partieEnCours) socket.emit('game:input', null);
}

function construireGrille(largeur, hauteur) {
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

  etat.grille.forEach((ligne, y) => {
    ligne.forEach((caseCourante, x) => {
      const div = cases[y * largeur + x];
      let classe = 'tile ' + CLASSE_CASE[caseCourante.type];
      if (caseCourante.type === 'base') classe += ' base-' + caseCourante.equipe;
      if (caseCourante.couleur) classe += ' couleur-' + caseCourante.couleur;
      if (div.className !== classe) div.className = classe;

      const bonus = caseCourante.bonus || '';
      if (div.dataset.bonus !== bonus) {
        div.dataset.bonus = bonus;
        div.replaceChildren();
        if (bonus && BONUS[bonus]) {
          const span = document.createElement('span');
          span.className = 'bonus bonus-' + bonus;
          span.textContent = BONUS[bonus].icone;
          span.title = BONUS[bonus].nom;
          div.append(span);
        }
      }
    });
  });

  const maintenant = performance.now();
  const liste = etat.bombes.map((bombe) => ({
    cle: `bombe ${bombe.x},${bombe.y}`,
    classe: `entity bomb ${bombe.couleur}`,
    x: bombe.x,
    y: bombe.y,
  }));

  for (const joueur of etat.joueurs) {
    if (!joueur.vivant) continue;
    let classe = `entity player ${joueur.equipe} ${joueur.direction}`;
    if (enTrainDeMarcher(joueur, maintenant)) classe += ' marche';
    if (joueur.invincible) classe += ' invincible';
    if (joueur.id === monJoueurId) classe += ' moi';
    liste.push({
      cle: 'joueur ' + joueur.id,
      classe,
      x: joueur.x,
      y: joueur.y,
      titre: joueur.nom,
    });
  }

  synchroniserEntites(liste);
  $('chrono').textContent = formaterTemps(etat.tempsRestant);
  $('score-orange').textContent = etat.scores.orange;
  $('score-bleu').textContent = etat.scores.bleu;
}

function enTrainDeMarcher(joueur, maintenant) {
  const avant = derniersPas.get(joueur.id);
  if (!avant || avant.x !== joueur.x || avant.y !== joueur.y) {
    derniersPas.set(joueur.id, {
      x: joueur.x,
      y: joueur.y,
      marcheJusqua: avant ? maintenant + 220 : 0,
    });
    return Boolean(avant);
  }
  return maintenant < avant.marcheJusqua;
}

function synchroniserEntites(liste) {
  const vues = new Set();
  for (const entite of liste) {
    let div = entites.get(entite.cle);
    if (!div) {
      div = document.createElement('div');
      entites.set(entite.cle, div);
      calqueEntites.append(div);
    }
    if (div.className !== entite.classe) div.className = entite.classe;
    div.style.setProperty('--x', entite.x);
    div.style.setProperty('--y', entite.y);
    if (entite.titre) div.title = entite.titre;
    vues.add(entite.cle);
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

/*function nomTouche(touche) {
  const noms = {
    ' ': t('touche_espace'),
    enter: t('touche_entree'),
    arrowup: '↑',
    arrowdown: '↓',
    arrowleft: '←',
    arrowright: '→',
  };
  return noms[touche] ?? touche.toUpperCase();
}*/

/*function afficherCommandes(equipe, touchesJoueur) {
  const decrire = (configuration) =>
    `${nomTouche(configuration.up)} ${nomTouche(configuration.left)} ${nomTouche(configuration.down)} ${nomTouche(configuration.right)}`;
  document.querySelector('.commandes').textContent =
    `Tu joues en ${equipe} : ${decrire(touchesJoueur)} + ${nomTouche(touchesJoueur.bomb)} pour poser une bombe.`;
}*/

function afficherResultat(gagnant, scores) {
  partieEnCours = false;
  viderTouches();
  ecranPartie.hidden = true;
  ecranResultat.hidden = false;
  const detail = t('detail_scores', { orange: scores.orange, bleu: scores.bleu });
  $('texte-gagnant').textContent =
    gagnant === 'egalite' ? t('egalite', { detail }) : t('gagne_' + gagnant, { detail });
  $('texte-gagnant').className = 'page-title gagnant-' + gagnant;
}
