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

  return router;
}