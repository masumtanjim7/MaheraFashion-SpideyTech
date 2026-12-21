import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { verifyMailer } from "./config/mailer.js";

const start = async () => {
  await connectDB();
  verifyMailer();
  app.listen(env.port, () => {
    console.log(`🚀 Server running on http://localhost:${env.port}`);
  });
};

start();
