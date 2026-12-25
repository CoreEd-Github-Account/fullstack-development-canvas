import type { CodeSnippet } from "../types";

export const databaseSnippet: CodeSnippet = {
  title: "Users table & database helper",
  language: "ts",
  code: `import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = {
  users: {
    async findByEmail(email: string) {
      const result = await pool.query(
        "SELECT id, email, password_hash AS \"passwordHash\" FROM users WHERE email = $1",
        [email]
      );
      return result.rows[0] ?? null;
    },
    async create(user: { email: string; passwordHash: string }) {
      await pool.query(
        "INSERT INTO users (email, password_hash) VALUES ($1, $2)",
        [user.email, user.passwordHash]
      );
    },
  },
};`,
  whatItDoes:
    "Connects to the database using DATABASE_URL and runs parameterized queries to find and create user accounts.",
  whyItMatters:
    "Parameterized queries ($1, $2) prevent SQL injection, and storing users in a database keeps accounts safe across server restarts.",
  whatBreaksWithoutIt:
    "Accounts disappear whenever the server restarts, or string-built SQL lets attackers read and wipe your tables.",
};
