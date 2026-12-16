import mongoose, { type Mongoose } from "mongoose";

/**
 * Shape of the cached Mongoose connection state stored on `globalThis`.
 */
interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
}

/**
 * Extend the Node.js global scope so TypeScript recognizes `globalThis.mongooseCache`
 * without falling back to `any`.
 */
declare global {
  var mongooseCache: MongooseCache | undefined;
}

/**
 * Reuse the cached connection across Next.js hot reloads in development
 * instead of opening a new MongoDB connection on every module re-evaluation.
 */
const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.mongooseCache = cached;

/**
 * Establishes (or returns an existing) MongoDB connection via Mongoose.
 */
export async function connectToDatabase(): Promise<Mongoose> {
  // Return immediately if an active connection is already cached.
  if (cached.conn) {
    return cached.conn;
  }

  const mongodbUri = process.env.MONGODB_URI;

  if (!mongodbUri) {
    throw new Error(
      "Please define the MONGODB_URI environment variable in your environment."
    );
  }

  // Share a single in-flight connection promise across concurrent requests.
  if (!cached.promise) {
    cached.promise = mongoose.connect(mongodbUri, {
      bufferCommands: false,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Reset the promise on failure so future calls can retry connecting.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default connectToDatabase;
