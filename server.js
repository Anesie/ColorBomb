import 'dotenv/config';
import express       from 'express';
import session       from 'express-session';
import path          from 'node:path';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { Server } from 'socket.io';
import { connectDB, disconnectDB } from './db/connect.js';
import authRouter    from './routes/Auth.js';
import pageRouter from './routes/Page.js';
import dataRouter from './routes/Data.js';
import GestionnaireParties from './services/GestionnaireParties.js';

const __dirname = import.meta.dirname;

const app  = express();
const PORT = Number(process.env.PORT) || 8080;
const httpServer = createServer(app);
const io = new Server(httpServer);

if (process.env.NODE_ENV === 'production') {
  if (!process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET doit être définie en production.');
  }
  app.set('trust proxy', 1);
}

const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  },
});

app.use(sessionMiddleware);
io.engine.use(sessionMiddleware);
io.use((socket, next) => {
  if (!socket.request.session?.userId) {
    return next(new Error('Connexion requise'));
  }
  next();
});
new GestionnaireParties(io);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

function requireLogin(req, res, next) {
  console.log('↳ requireLogin pour :', req.path, '— userId =', req.session.userId);
  if (!req.session.userId) {
    if (req.originalUrl.startsWith('/api/')) {
      return res.status(401).json({ error: 'Connexion requise' });
    }

      return res.redirect('/connexion.html?retour=' + encodeURIComponent(req.originalUrl));
  }
  next();
}

// --- Authentication routes (/api/login, /api/logout, /api/user) ---
app.use('/api', authRouter);
app.use('/api', dataRouter(requireLogin));


// --- HTML pages (avant express.static, sinon requireLogin est contourné) ---
app.use(pageRouter(requireLogin));
app.get('/option',      //requireLogin,
        (req,res) => res.redirect('/option.html'));

// La logique du jeu est aussi servie pour les éléments partagés avec le navigateur.
app.use('/game', express.static(path.join(__dirname, 'game')));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));



// --- Démarrer le serveur ---
try {
  await connectDB();
} catch (err) {
  console.error('Connexion MongoDB impossible :', err.message);
}

httpServer.on('error', async (err) => {
  console.error(`Impossible de démarrer sur le port ${PORT} :`, err.message);
  try {
    await disconnectDB();
  } catch (shutdownError) {
    console.error('Erreur lors de la fermeture de MongoDB :', shutdownError.message);
  }
  process.exit(1);
});

httpServer.listen(PORT, () => {
  console.log(`Serveur démarré sur le port http://localhost:8080`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    io.close();
    await disconnectDB();
    process.exit(0);
  });
}
