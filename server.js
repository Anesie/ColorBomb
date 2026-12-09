const express       = require('express');
const session       = require('express-session');
// const SQLiteStore   = require('connect-sqlite3')(session);
const bcrypt        = require('bcrypt');
const multer        = require('multer');
const path          = require('path');
// const sqlite3       = require('sqlite3').verbose();

const app  = express();
const PORT = 8080;

/*const db = new sqlite3.Database('./scripts/.db', err => {
  if (err) console.error('Erreur ouverture DB:', err);
});*/

app.use(session({
  // store: new SQLiteStore({ db: 'sessions.db', dir: './scripts' }),
  secret: 'changez_ce_secret_pour_prod',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const upload = multer({ dest: path.join(__dirname, 'public/uploads') });

function requireLogin(req, res, next) {
  console.log('↳ requireLogin pour :', req.path, '— userId =', req.session.userId);
  if (!req.session.userId) {
    if (req.path.startsWith('/api/')) {
      return res.status(401).json({ error: 'Connexion requise' });
    }
    return res.redirect('/connexion.html');
  }
  next();
}

// --- Authentication routes ---

/*
app.post('/api/login', (req, res) => {
  ...
});
*/

// logout
app.post('/api/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: 'Impossible de déconnecter' });
    res.clearCookie('connect.sid');
    res.json({ loggedOut: true });
  });
});

// user
app.get('/api/user', (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Non connecté' });
  }
  res.json({ username: req.session.username });
});

// --- API ---
/*
app.get('/api/...', (req, res) => {
  ...
});

app.get('/api/../:id', (req, res) => {
  ...
});

app.post(
  '/api/',
  requireLogin,
  upload.single('photo'),
  (req, res) => {
    ...
  }
);

app.post(
  '/api/.../:id/rate',
  requireLogin,
  express.json(),
  (req, res) => {
    ...
  }
);
*/

// --- HTML pages ---
app.get('/connexion.html',                (req,res) => res.sendFile(path.join(__dirname,'/public/connexion.html')));
app.get('/board1.html', //requireLogin,
        (req,res) => res.sendFile(path.join(__dirname,'/public/board1.html')));
app.get('/option',      //requireLogin,
        (req,res) => res.redirect('/option.html'));
app.get('/index.html',                (req,res) => res.sendFile(path.join(__dirname,'/public/index.html')));
app.get('/',                              (req,res) => res.sendFile(path.join(__dirname,'/public/index.html')));

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// --- Démarrer le serveur ---
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
