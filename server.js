

const express       = require('express');
const session = require("express-session");
>>>>>>> 24c9d6f3926bafdcd49c0627998fbf19f7cc9d3f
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

<<<<<<< HEAD
// --- API ---
/*
=======
/*
// --- API ---
>>>>>>> 24c9d6f3926bafdcd49c0627998fbf19f7cc9d3f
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

<<<<<<< HEAD
=======

>>>>>>> 24c9d6f3926bafdcd49c0627998fbf19f7cc9d3f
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
<<<<<<< HEAD
=======

>>>>>>> 24c9d6f3926bafdcd49c0627998fbf19f7cc9d3f
*/
