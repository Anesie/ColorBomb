
const langSelect = document.getElementById('lang-select');
const slider = document.getElementById('volume-slider');
const muteBtn = document.getElementById('mute-btn');


langSelect.value = localStorage.getItem('lang') || 'fr';
slider.value = localStorage.getItem('volume') ?? '80';
afficherBoutonSon();


langSelect.addEventListener('change', () => {
  localStorage.setItem('lang', langSelect.value);
  location.reload(); // recharge la page pour l'afficher tout de suite dans la nouvelle langue
});

slider.addEventListener('input', () => {
  localStorage.setItem('volume', slider.value);
  appliquerVolume(); 
});

muteBtn.addEventListener('click', () => {
  const coupe = localStorage.getItem('muted') === 'true';
  localStorage.setItem('muted', String(!coupe));
  afficherBoutonSon();
  appliquerVolume();
});

function afficherBoutonSon() {
  const coupe = localStorage.getItem('muted') === 'true';
  muteBtn.textContent = coupe ? t('remettre_son') : t('couper_son');
}
