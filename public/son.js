
const musique = new Audio('/sounds/musique.mp3');
musique.loop = true;
appliquerVolume();

function appliquerVolume() {
  const coupe = localStorage.getItem('muted') === 'true';
  const volume = parseInt(localStorage.getItem('volume') ?? '80', 10) / 100;
  musique.volume = coupe ? 0 : volume;
}

function lancerMusique() {
  musique.play().catch(() => {});
}
lancerMusique();
document.addEventListener('click', lancerMusique, { once: true });
document.addEventListener('keydown', lancerMusique, { once: true });
