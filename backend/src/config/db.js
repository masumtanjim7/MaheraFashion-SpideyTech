import mongoose from "mongoose";
import { env } from "./env.js";

// Cache connection across Vercel Serverless invocations
const cached = (globalThis.__mongooseCache ??= { conn: null, promise: null });

export const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!env.mongoUri) {
    throw new Error("MONGODB_URI is not set in environment variables");
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(env.mongoUri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 10000,
      })
      .then((m) => {
        console.log(`✅ MongoDB connected: ${m.connection.host}`);
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
};
