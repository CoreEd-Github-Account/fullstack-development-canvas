import type { CodeSnippet } from "../types";

export const loginSnippet: CodeSnippet = {
  title: "Login route & httpOnly cookie",
  language: "ts",
  code: `import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await db.users.findByEmail(email);
  const valid = user && (await bcrypt.compare(password, user.passwordHash));

  if (!valid) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {
    expiresIn: "1h",
  });

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  res.json({ message: "Signed in" });
});`,
  whatItDoes:
    "Checks the email and password with bcrypt.compare, signs a short-lived token using JWT_SECRET, and stores it in a protected cookie.",
  whyItMatters:
    "Returning the same error stops attackers from guessing which emails exist, and httpOnly keeps page scripts from stealing the cookie.",
  whatBreaksWithoutIt:
    "Attackers could tamper with a plain user ID, read tokens from JavaScript, or reuse leaked tokens forever.",
};
