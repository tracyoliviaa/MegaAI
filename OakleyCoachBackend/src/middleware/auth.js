import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function requireAuth(request, response, next) {
  const header = request.get("authorization");
  const token = header?.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;

  if (!token) {
    return response.status(401).json({ error: "Authentication required.", code: "AUTH_REQUIRED" });
  }

  try {
    request.user = jwt.verify(token, env.JWT_SECRET);
    return next();
  } catch {
    return response.status(401).json({ error: "Session expired.", code: "TOKEN_EXPIRED" });
  }
}
