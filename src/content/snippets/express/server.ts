import type { CodeSnippet } from "../types";

export const serverSnippet: CodeSnippet = {
  title: "Express server setup",
  language: "ts",
  code: `import express from "express";
import cookieParser from "cookie-parser";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.listen(4000, () => {
  console.log("API listening on port 4000");
});`,
  whatItDoes:
    "Creates an Express server, parses JSON bodies and cookies, and starts listening for HTTP requests on port 4000.",
  whyItMatters:
    "Every route and security check lives inside this server so clients never access your database directly.",
  whatBreaksWithoutIt:
    "Requests from the browser have nowhere to go, and JSON bodies or cookies cannot be read by your routes.",
};
