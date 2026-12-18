// affiche dans l'en-tête si le joueur est connecté ou non
const authContainer = document.getElementById('auth-container');

if (authContainer) {
  fetch('/api/user')
    .then((res) => (res.ok ? res.json() : null))
    .then((user) => (user ? afficherConnecte(user.username) : afficherDeconnecte()))
    .catch(() => afficherDeconnecte());
}

// Connecté : son nom + un bouton Déconnexion
function afficherConnecte(username) {
  const nom = document.createElement('span');
  nom.textContent = t('connecte', { nom: username });

  const bouton = document.createElement('button');
  bouton.className = 'nav-btn';
  bouton.textContent = t('deconnexion');
  bouton.addEventListener('click', () => {
    fetch('/api/logout', { method: 'POST' }).then(() => {
      location.href = '/';
    });
  });

  // le nom va à droite du header, le bouton reste dans la barre de navigation
  nom.className = 'nom-connecte';
  const header = document.querySelector('header');
  if (header) {
    header.append(nom);
  } else {
    authContainer.append(nom, ' ');
  }
  authContainer.append(bouton);
}

// Pas connecté : un bouton Connexion
function afficherDeconnecte() {
  const bouton = document.createElement('button');
  bouton.className = 'nav-btn';
  bouton.textContent = t('connexion');
  bouton.addEventListener('click', () => {
    location.href = '/connexion.html';
  });

  authContainer.append(bouton);
}
