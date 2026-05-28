import { Router } from "express";
import { z } from "zod";
import { loginUser, registerUser } from "../services/auth.js";

export const authRouter = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

authRouter.post("/register", async (request, response, next) => {
  try {
    const input = registerSchema.parse(request.body);
    response.status(201).json(await registerUser(input));
  } catch (error) {
    next(error);
  }
});

authRouter.post("/login", async (request, response, next) => {
  try {
    const input = loginSchema.parse(request.body);
    response.json(await loginUser(input));
  } catch (error) {
    next(error);
  }
});

authRouter.get("/me", (request, response) => {
  response.json({ message: "Add requireAuth here when database-backed sessions are enabled." });
});
