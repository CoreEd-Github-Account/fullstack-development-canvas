import { describe, expect, it } from "vitest";
import { EXPRESS_SNIPPETS, getSnippetForBlock } from "./index";

describe("Express code snippets", () => {
  const expectedRefs = [
    "server",
    "signup",
    "password-hash",
    "login",
    "auth-middleware",
    "database",
  ];

  it("defines all six Express snippets within 25 lines of code", () => {
    for (const ref of expectedRefs) {
      const snippet = EXPRESS_SNIPPETS[ref];
      expect(snippet, `missing snippet: ${ref}`).toBeDefined();
      const lines = snippet.code.trim().split("\n");
      expect(lines.length, `${ref} exceeds 25 lines`).toBeLessThanOrEqual(25);
      expect(snippet.whatItDoes.length).toBeGreaterThan(10);
      expect(snippet.whyItMatters.length).toBeGreaterThan(10);
      expect(snippet.whatBreaksWithoutIt.length).toBeGreaterThan(10);
    }
  });

  it("covers security requirements in login and auth middleware", () => {
    const login = EXPRESS_SNIPPETS.login.code;
    expect(login).toContain("bcrypt.compare");
    expect(login).toContain("expiresIn");
    expect(login).toContain("process.env.JWT_SECRET");
    expect(login).toContain("httpOnly: true");
    expect(login).toContain("secure:");
    expect(login).toContain("sameSite:");
    expect(login).toContain("Invalid email or password");

    const mw = EXPRESS_SNIPPETS["auth-middleware"].code;
    expect(mw).toContain("401");
    expect(mw).toContain("jwt.verify");
  });

  it("returns fallback explanation for client block without code", () => {
    const result = getSnippetForBlock("express", "client");
    expect(result.snippet).toBeNull();
    expect(result.fallbackSummary).toContain("HTTP requests");
  });
});
