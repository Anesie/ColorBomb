import 'dotenv/config';
import express       from 'express';
import session       from 'express-session';
// import connectSqlite3 from 'connect-sqlite3';
// const SQLiteStore   = connectSqlite3(session);
import multer        from 'multer';
import path          from 'node:path';
// import sqlite3       from 'sqlite3';
import { connectDB, disconnectDB } from './db/connect.js';
import authRouter    from './routes/Auth.js';
import pageRouter from './routes/Page.js';
import dataRouter from './routes/Data.js';

<<<<<<< HEAD

const express       = require('express');
const session = require("express-session");

// const SQLiteStore   = require('connect-sqlite3')(session);
const bcrypt        = require('bcrypt');
const multer        = require('multer');
const path          = require('path');
const Truc = require('../game/plateau');
// const sqlite3       = require('sqlite3').verbose();
=======
const __dirname = import.meta.dirname;
>>>>>>> b895a26894dacc9be4f9b22bb51161c68a5402f1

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
// --- HTML pages ---
app.get('/connexion.html',                (req,res) => res.sendFile(path.join(__dirname,'/public/connexion.html')));
app.get('/board1.html', //requireLogin,
        (req,res) => res.sendFile(path.join(__dirname,'/public/board1.html')));
=======

// --- HTML pages (avant express.static, sinon requireLogin est contourné) ---
app.use(pageRouter(requireLogin));
>>>>>>> b895a26894dacc9be4f9b22bb51161c68a5402f1
app.get('/option',      //requireLogin,
        (req,res) => res.redirect('/option.html'));

app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));



// --- Démarrer le serveur ---
try {
  await connectDB();
} catch (err) {
  console.error('Connexion MongoDB impossible :', err.message);
}

app.listen(PORT, err => {
  if (err) {
    console.error(`Impossible de démarrer sur le port ${PORT} :`, err.message);
    process.exit(1);
  }
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, async () => {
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
<<<<<<< HEAD
=======

>>>>>>> 24c9d6f3926bafdcd49c0627998fbf19f7cc9d3f
*/
