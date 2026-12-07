//gestion de la lecture de la langue et du son
const lang = localStorage.getItem('lang') || 'fr';
const muted = localStorage.getItem('muted') === 'true';
const volume = muted ? 0 : (parseInt(localStorage.getItem('volume') ?? '80', 10) / 100);

// Audio
const explosionSound = new Audio('/sounds/bomb.mp3');
explosionSound.volume = volume; // entre 0.0 et 1.0
explosionSound.play();
