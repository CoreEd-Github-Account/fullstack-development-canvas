import type { CodeSnippet } from "../types";

export const passwordHashSnippet: CodeSnippet = {
  title: "Password hashing with bcrypt",
  language: "ts",
  code: `import bcrypt from "bcrypt";

const SALT_ROUNDS = 12;

export async function hashPassword(password: string) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  storedHash: string
) {
  return bcrypt.compare(password, storedHash);
}`,
  whatItDoes:
    "Turns a plain password into a salted, one-way hash using bcrypt, and safely compares future login attempts against that hash.",
  whyItMatters:
    "A unique salt stops attackers from matching identical passwords, and slow hashing makes brute-force guessing expensive.",
  whatBreaksWithoutIt:
    "If the database leaks, attackers can immediately read every user's real password in plain text.",
};
