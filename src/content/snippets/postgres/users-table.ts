import type { CodeSnippet } from "../types";

export const usersTableSnippet: CodeSnippet = {
  title: "users table (PostgreSQL)",
  language: "sql",
  code: `CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);`,
  whatItDoes:
    "Defines the users table with an auto-incrementing primary key, unique email, password hash, and timestamp.",
  whyItMatters:
    "A stable primary key lets other tables link to a user reliably, even if they update their email later.",
  whatBreaksWithoutIt:
    "Duplicate emails or missing IDs make relationships and lookups unreliable.",
};
