import type { CodeSnippet } from "../types";

export const postsTableSnippet: CodeSnippet = {
  title: "posts table & foreign key (PostgreSQL)",
  language: "sql",
  code: `CREATE TABLE posts (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_posts_user_id ON posts(user_id);`,
  whatItDoes:
    "Creates posts linked to users via a foreign key and adds an index on user_id for fast lookups.",
  whyItMatters:
    "The foreign key prevents orphan posts, and the index avoids scanning the whole table for one user's posts.",
  whatBreaksWithoutIt:
    "Orphan records pile up or profile queries slow down drastically as posts grow.",
};
