// scores.js — remplit le tableau avec les 3 meilleurs joueurs (score total)
const corps = document.getElementById('scores-body');
const messageVide = document.getElementById('scores-vide');

fetch('/api/leaderboard?sort=score&limit=3')
  .then((res) => {
    if (!res.ok) throw new Error();
    return res.json();
  })
  .then((joueurs) => {
    // garde seulement les joueurs qui ont déjà joué au moins une partie
    joueurs = joueurs.filter((j) => j.stats.gamesPlayed > 0);

    if (joueurs.length === 0) {
      messageVide.textContent = "Aucune partie jouée pour l'instant.";
      return;
    }

    corps.replaceChildren(); // enlève les lignes avec des "-"

    joueurs.forEach((j, index) => {
      const ligne = document.createElement('tr');
      const valeurs = [index + 1, j.username, j.stats.totalScore, j.stats.wins, j.stats.gamesPlayed];

      for (const valeur of valeurs) {
        const cellule = document.createElement('td');
        cellule.textContent = valeur;
        ligne.append(cellule);
      }
      corps.append(ligne);
    });
  })
  .catch(() => {
    messageVide.textContent = 'Impossible de charger les scores.';
  });
