import express  from 'express';
import mongoose from 'mongoose';
import { User } from '../Models/Users.js';

const router = express.Router();

function openSession(req, user) {
  req.session.userId   = user._id.toString();
  req.session.username = user.username;
}

// Connexion ou inscription (selon la case "register")
router.post('/login', async (req, res) => {
  const { username, password, register } = req.body ?? {};

  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
    return res.status(400).json({ error: 'Identifiant et mot de passe requis' });
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Base de données indisponible' });
  }

  try {
    // Inscription
    if (register === 'on' || register === true) {
      const user = await User.register(username.trim(), password);
      openSession(req, user);
      return res.status(201).json({ username: user.username });
    }

    // Connexion
    const user = await User.login(username.trim(), password);
    if (!user) {
      return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect' });
    }
    openSession(req, user);
    res.json({ username: user.username });
  } catch (err) {
    if (err.message === "Ce nom d'utilisateur existe déjà") {
      return res.status(409).json({ error: err.message });
    }
    if (err.name === 'ValidationError' || err.message.startsWith('Le mot de passe')) {
      return res.status(400).json({ error: err.message });
    }
    console.error('Erreur /api/login :', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// Déconnexion
router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Impossible de se déconnecter' });
    res.clearCookie('connect.sid');
    res.json({ loggedOut: true });
  });
});

// Joueur connecté
router.get('/user', (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Non connecté' });
  res.json({ username: req.session.username });
});

export default router;
