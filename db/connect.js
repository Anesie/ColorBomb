import mongoose from "mongoose";
import { mkdirSync } from "node:fs";
import path from "node:path";

const DB_NAME = "colorbombs";
const DB_PATH = path.join(import.meta.dirname, "..", "data", "db");

let memoryServer = null;

async function startMemoryServer() {
  const { MongoMemoryServer } = await import("mongodb-memory-server");

  mkdirSync(DB_PATH, { recursive: true });

  // wiredTiger + dbPath fixe : les données survivent au redémarrage du serveur
  memoryServer = await MongoMemoryServer.create({
    instance: { dbPath: DB_PATH, storageEngine: "wiredTiger", dbName: DB_NAME },
  });

  return memoryServer.getUri(DB_NAME);
}

export async function connectDB() {
  let uri = process.env.MONGODB_URI;

  if (!uri) {
    console.log("MONGODB_URI non définie : démarrage de mongodb-memory-server...");
    uri = await startMemoryServer();
  }

  await mongoose.connect(uri);

  console.log(
    "MongoDB connecté :",
    mongoose.connection.name
  );
}

export async function disconnectDB() {
  if (memoryServer) {
    // Sous Windows, stop() tue mongod sans arrêt propre : on force l'écriture sur disque avant
    await mongoose.connection.db.admin().command({ fsync: 1 });
  }
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop({ doCleanup: false });
    memoryServer = null;
  }
}
