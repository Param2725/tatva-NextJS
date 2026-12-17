// Runs a local MongoDB for development. Data is kept in .data/mongo.
// Keep this terminal open, and press Ctrl+C to stop.
import { mkdirSync } from "node:fs";
import { MongoMemoryServer } from "mongodb-memory-server-core";

const dbPath = ".data/mongo";
mkdirSync(dbPath, { recursive: true });

const server = await MongoMemoryServer.create({
  instance: { port: 27018, ip: "127.0.0.1", dbName: "tatva", dbPath, storageEngine: "wiredTiger" },
});
console.log(`MongoDB is running at ${server.getUri("tatva")}`);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, async () => {
    await server.stop({ doCleanup: false });
    process.exit(0);
  });
}
