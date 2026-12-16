import mongoose from "mongoose";

// Kept on globalThis so hot reloads and concurrent requests share one connection.
const store = globalThis as typeof globalThis & { _mongo?: Promise<typeof mongoose> };

export function connectDb(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. See .env.example.");

  store._mongo ??= mongoose
    .connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 8000, maxPoolSize: 10 })
    .catch((error: unknown) => {
      // Let the next request try again instead of caching the failure.
      store._mongo = undefined;
      throw error;
    });

  return store._mongo;
}
