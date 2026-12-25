import type { CodeSnippet } from "../types";

export const authMiddlewareSnippet: CodeSnippet = {
  title: "Auth middleware",
  language: "ts",
  code: `import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.token;

  if (!token) {
    return res.status(401).json({ error: "Not signed in" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = payload;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

app.get("/profile", requireAuth, async (req, res) => {
  res.json({ user: req.user });
});`,
  whatItDoes:
    "Runs before protected routes like /profile, reads the cookie token, verifies its signature, and rejects missing or invalid tokens with 401.",
  whyItMatters:
    "Security must be checked on the server because anyone can call your API directly without using your UI buttons.",
  whatBreaksWithoutIt:
    "Unauthenticated visitors can fetch private routes like /profile even if you hide the link in the frontend.",
};
