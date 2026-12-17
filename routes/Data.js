import express from 'express';
import { User } from '../models/Users.js';
import { Game } from '../models/Game.js';

export default function dataRouter(requireLogin) {
  const router = express.Router();

  router.get('/leaderboard', async (req, res) => {
    let sortBy = { 'stats.wins': -1 };
    if (req.query.sort === 'score') {
      sortBy = { 'stats.totalScore': -1 };
    }
  
    let limit = Number(req.query.limit) || 10;
    if (limit < 1 || limit > 50) limit = 10;
  
    try {
      const users = await User.find()
        .sort(sortBy)
        .limit(limit)
        .select('username stats');
      res.json(users);
    } catch (err) {
      console.error('Erreur /api/leaderboard :', err);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  });

  router.get('/me/stats', requireLogin, async (req, res) => {
    try {
      const user = await User.findById(req.session.userId).select('username stats');
      if (!user) {
        return res.status(404).json({ error: 'Utilisateur introuvable' });
      }
      res.json(user);
    } catch (err) {
      console.error('Erreur /api/me/stats :', err);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  });

  router.get('/me/settings', requireLogin, async (req, res) => {
    try {
      const user = await User.findById(req.session.userId).select('settings');
      if (!user) {
        return res.status(404).json({ error: 'Utilisateur introuvable' });
      }
      res.json(user.settings.keys);
    } catch (err) {
      console.error('Erreur GET /api/me/settings :', err);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  });

  router.put('/me/settings', requireLogin, async (req, res) => {
    const body = req.body ?? {};
    const allowed = ['up', 'down', 'left', 'right', 'bomb'];
    const update = {};
  
    for (const name of allowed) {
      const value = body[name];
      if (value === undefined) continue;
  
      if (typeof value !== 'string' || value.length === 0 || value.length > 20) {
        return res.status(400).json({ error: 'Touche invalide pour ' + name });
      }
      update['settings.keys.' + name] = value;
    }
  
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ error: 'Aucune touche à modifier' });
    }
  
    try {
      const user = await User.findByIdAndUpdate(
        req.session.userId,
        { $set: update },
        { returnDocument: 'after', runValidators: true }
      ).select('settings');
  
      if (!user) {
        return res.status(404).json({ error: 'Utilisateur introuvable' });
      }
      res.json(user.settings.keys);
    } catch (err) {
      console.error('Erreur PUT /api/me/settings :', err);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  });
    
    // Enregistre le résultat d'une partie dans les stats du joueur connecté.
    router.post('/me/result', requireLogin, async (req, res) => {
      const { resultat, score } = req.body ?? {};
      const champs = {
        victoire: 'stats.wins',
        defaite: 'stats.loses',
        egalite: 'stats.draws',
      };

      if (!champs[resultat] || typeof score !== 'number' || score < 0) {
        return res.status(400).json({ error: 'Résultat invalide' });
      }

      try {
        const user = await User.findByIdAndUpdate(
          req.session.userId,
          {
            $inc: {
              'stats.gamesPlayed': 1,
              [champs[resultat]]: 1,
              'stats.totalScore': score,
            },
          },
          { returnDocument: 'after' }
        ).select('username stats');

        if (!user) {
          return res.status(404).json({ error: 'Utilisateur introuvable' });
        }
        res.json(user);
      } catch (err) {
        console.error('Erreur POST /api/me/result :', err);
        res.status(500).json({ error: 'Erreur serveur' });
      }
    });

  router.get('/me/games', requireLogin, async (req, res) => {
    try {
      const games = await Game.find({ 'players.user': req.session.userId })
        .sort({ endedAt: -1 })
        .limit(20)
        .select('matchId map startedAt endedAt winnerTeam players');
      res.json(games);
    } catch (err) {
      console.error('Erreur /api/me/games :', err);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  });

  return router;
}
