import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { ZodError } from "zod";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.js";
import { coachRouter } from "./routes/coach.js";
import { knowledgeRouter } from "./routes/knowledge.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));

app.get("/health", (_request, response) => {
  response.json({ status: "ok", service: "oakley-coach-backend", ts: new Date().toISOString() });
});

app.use("/auth", authRouter);
app.use("/coach", coachRouter);
app.use("/knowledge", knowledgeRouter);

app.use((error, _request, response, _next) => {
  if (error instanceof ZodError) {
    return response.status(422).json({
      error: "Invalid request.",
      code: "VALIDATION_ERROR",
      details: error.flatten()
    });
  }

  const status = error.status || 500;
  return response.status(status).json({
    error: error.message || "Unexpected server error.",
    code: error.code || "INTERNAL_SERVER_ERROR"
  });
});

app.listen(env.PORT, () => {
  console.log(`Oakley Coach backend running on http://localhost:${env.PORT}`);
});
