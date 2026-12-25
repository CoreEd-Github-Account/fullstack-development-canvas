import type { BlockKind } from "@/engine/types";
import type { CodeSnippet } from "./types";
import { serverSnippet } from "./express/server";
import { signupSnippet } from "./express/signup";
import { passwordHashSnippet } from "./express/password-hash";
import { loginSnippet } from "./express/login";
import { authMiddlewareSnippet } from "./express/auth-middleware";
import { databaseSnippet } from "./express/database";
import { loginFormSnippet } from "./react/login-form";
import { usersTableSnippet } from "./postgres/users-table";
import { postsTableSnippet } from "./postgres/posts-table";

export const EXPRESS_SNIPPETS: Record<string, CodeSnippet> = {
  server: serverSnippet,
  signup: signupSnippet,
  "password-hash": passwordHashSnippet,
  login: loginSnippet,
  "auth-middleware": authMiddlewareSnippet,
  database: databaseSnippet,
};

export const REACT_SNIPPETS: Record<string, CodeSnippet> = {
  "login-form": loginFormSnippet,
  api: loginSnippet,
};

export const POSTGRES_SNIPPETS: Record<string, CodeSnippet> = {
  "users-table": usersTableSnippet,
  "posts-table": postsTableSnippet,
};

const BLOCK_TO_CODE_REF: Partial<Record<BlockKind, string>> = {
  backend: "server",
  database: "database",
  signupRoute: "signup",
  passwordHash: "password-hash",
  loginRoute: "login",
  authMiddleware: "auth-middleware",
  loginForm: "login-form",
  api: "api",
  usersTable: "users-table",
  postsTable: "posts-table",
  primaryKey: "users-table",
  foreignKey: "posts-table",
  dbIndex: "posts-table",
};

const NO_CODE_EXPLANATIONS: Partial<Record<BlockKind, { title: string; summary: string }>> = {
  client: {
    title: "Client (Browser or App)",
    summary:
      "The client sends HTTP requests (like POST /signup or POST /login) and displays responses from the server. It never stores database passwords or verifies tokens itself.",
  },
};

export function getSnippetForBlock(
  stack: string,
  kind: BlockKind
): { snippet: CodeSnippet | null; fallbackTitle?: string; fallbackSummary?: string } {
  const codeRef = BLOCK_TO_CODE_REF[kind];
  if (stack === "express" && codeRef && EXPRESS_SNIPPETS[codeRef]) {
    return { snippet: EXPRESS_SNIPPETS[codeRef] };
  }
  if (stack === "react" && codeRef && REACT_SNIPPETS[codeRef]) {
    return { snippet: REACT_SNIPPETS[codeRef] };
  }
  if (stack === "postgres" && codeRef && POSTGRES_SNIPPETS[codeRef]) {
    return { snippet: POSTGRES_SNIPPETS[codeRef] };
  }
  const fallback = NO_CODE_EXPLANATIONS[kind];
  return {
    snippet: null,
    fallbackTitle: fallback?.title ?? kind,
    fallbackSummary:
      fallback?.summary ?? "No code snippet is available for this block yet.",
  };
}
