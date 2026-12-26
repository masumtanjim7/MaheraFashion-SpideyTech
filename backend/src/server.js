import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { verifyMailer } from "./config/mailer.js";

const start = async () => {
  try {
    await connectDB();
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  }
  verifyMailer();
  app.listen(env.port, () => {
    console.log(`🚀 Server running on http://localhost:${env.port}`);
  });
};

// Only bind a port when running directly (not when imported as a Vercel Serverless handler)
if (!process.env.VERCEL) {
  start();
}

export default app;
