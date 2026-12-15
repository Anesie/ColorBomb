const express    = require('express');
const router     = express.Router();
const { serveHTML } = require('../lib/espaces-html');

module.exports = (requireLogin) => {

  // Pages pas besoin d'être connecté
  router.get('/',               (req, res) => serveHTML(res, '../public', 'index.html'));
  router.get('/option.html',    (req, res) => serveHTML(res, '../public', 'option.html'));
  router.get('/connexion.html', (req, res) => serveHTML(res, '../public', 'connexion.html'));

  // Pages où il faut être connecté
  router.get('/score.html', requireLogin, (req, res) =>
    serveHTML(res, '../public', 'score.html')
  );
  router.get('/play.html', requireLogin, (req, res) =>
    serveHTML(res, '../public', 'play.html')
  );

  return router;
};
