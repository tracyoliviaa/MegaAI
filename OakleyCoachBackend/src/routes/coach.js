import { Router } from "express";
import { z } from "zod";
import { createCoachReply } from "../services/coach.js";

export const coachRouter = Router();

const coachSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000)
      })
    )
    .min(1)
    .max(40)
});

coachRouter.post("/", async (request, response, next) => {
  try {
    const input = coachSchema.parse(request.body);
    response.json(await createCoachReply(input.messages));
  } catch (error) {
    next(error);
  }
});
