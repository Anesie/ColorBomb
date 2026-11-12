/*// Import the HTTP module. The node: prefix is used to import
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

// Start the server and listen to incoming requests on port 8080.
server.listen(8080, "localhost", () => {
  // This function is called when the server is ready to accept
  // requests.
  console.log("Server is running at http://localhost:8080/");

});*/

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
