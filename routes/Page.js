import express from 'express';
import path    from 'node:path';

const PUBLIC_DIR = path.join(import.meta.dirname, '../public');

const sendPage = (file) => (req, res) => res.sendFile(path.join(PUBLIC_DIR, file));

export default function pageRouter(requireLogin) {
  const router = express.Router();

  // Pages pas besoin d'être connecté
  router.get('/',               sendPage('index.html'));
  router.get('/option.html',    sendPage('option.html'));
  router.get('/connexion.html', sendPage('connexion.html'));

  // Pages où il faut être connecté
  router.get('/scores.html', requireLogin, sendPage('scores.html'));
  router.get('/play.html',   requireLogin, sendPage('play.html'));

  return router;
}
