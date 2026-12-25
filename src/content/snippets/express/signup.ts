import type { CodeSnippet } from "../types";

export const signupSnippet: CodeSnippet = {
  title: "Sign-up route (POST /signup)",
  language: "ts",
  code: `import bcrypt from "bcrypt";

app.post("/signup", async (req, res) => {
  const { email, password } = req.body;
  const existing = await db.users.findByEmail(email);

  if (existing) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await db.users.create({ email, passwordHash });

  res.status(201).json({ message: "Account created" });
});`,
  whatItDoes:
    "Accepts an email and password in the POST request body, checks for duplicate emails, hashes the password, and saves the new user.",
  whyItMatters:
    "Using POST keeps passwords out of the URL, browser history, and standard server access logs.",
  whatBreaksWithoutIt:
    "Users cannot create accounts, or passwords leak into URLs and logs if sent with a GET request.",
};
