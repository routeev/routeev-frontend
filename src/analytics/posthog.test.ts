import { describe, expect, it } from "vitest";
import { subDelJwt } from "./posthog";

// El distinct_id de PostHog sale de aca y tiene que ser el mismo que usa el
// backend (`str(user["id"])`): si cambia, una persona aparece dos veces.
function jwt(payload: object): string {
  const b64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `eyJhbGciOiJIUzI1NiJ9.${b64}.firma`;
}

describe("subDelJwt", () => {
  it("devuelve el sub tal cual viene", () => {
    expect(subDelJwt(jwt({ sub: "42", username: "ana" }))).toBe("42");
  });

  it("devuelve null si no hay sub o el token esta roto", () => {
    expect(subDelJwt(jwt({ username: "ana" }))).toBeNull();
    expect(subDelJwt(jwt({ sub: 42 }))).toBeNull();
    expect(subDelJwt("no-es-un-jwt")).toBeNull();
    expect(subDelJwt("a.%%%.c")).toBeNull();
  });
});
