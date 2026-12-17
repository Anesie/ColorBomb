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
    return res.redirect('/connexion.html');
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
  console.log(`Serveur démarré sur le port ${PORT}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
    io.close();
    await disconnectDB();
    process.exit(0);
  });
}

/*
// Import the HTTP module. The node: prefix is used to import
// built-in modules.
import http from "node:http";
import { indexPage } from "./pages/index.js";

// Create the server.
let server = http.createServer((request, response) => {
  // Write the response headers. In that case we specify that
  // the response status is 200 (OK) and that the content is HTML.
  response.writeHead(200, { "Content-Type": "text/html" });
  // Write the response body and specify that the response
  // is complete.
  response.end(indexPage());
});
a
// Start the server and listen to incoming requests on port 8080.
server.listen(8080, "localhost", () => {
  // This function is called when the server is ready to accept
  // requests.
  console.log("Server is running at http://localhost:8080/");

});

import express from "express";
// Import the `indexPage` function from the `pages/index.js` file.
import { indexPage } from "./pages/index.js";

// Create an Express application.
let app = express();
// Define the port to listen to.
let port = 8080;

// Define a route for the root URL.
app.get("/", (request, response) => {
  response.send(indexPage());
});

// Start the server.
app.listen(port, () => {
  console.log(`Server started at http://localhost:${port}`);
});

app.get("/profile", (request, response) => {
  // Get the /profile page.
});

app.post("/orders", (request, response) => {
  // The content of the request is in `request.body`.
  // It requires a parsing middleware to be set up
  // (more on this later).
  let order = request.body;
  // Record the order and return a response.
});

app.put("/orders/:orderId", (request, response) => {
  // Get the order ID from the `:orderId` part of the URL
  // (more on this later).
  let userId = request.params.orderId;
  // Update the order with the ID `orderId` and return a response.
});

app.delete("/orders/:orderId", (request, response) => {
  // Delete something and return a response.
});

app.get("/users/?????", (request, response) => {
  // Handle some user request.
});

app.get("/users/:userId", (request, response) => {
  let { userId } = request.params;
  response.set("Content-Type", "text/plain");
  response.send(`Hello ${userId}`);
});

//multiple paramètres

app.get("/users/:userId", (request, response) => {
  let { userId } = request.params;
  response.set("Content-Type", "text/plain");
  response.send(`Hello ${userId}`);
});

app.get("/users/:userId/orders/:orderId", (request, response) => {
  let { userId, orderId } = request.params;
  response.set("Content-Type", "text/plain");
  response.send(`Hello ${userId}, your order ID is ${orderId}`);
});

*/
