import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { canModerate } from "./adminAccess.js";

describe("accès admin", () => {
  it("n'autorise que un compte admin non suspendu", () => {
    assert.equal(canModerate({ role: "admin", suspended: false }), true);
    assert.equal(canModerate({ role: "student", suspended: false }), false);
    assert.equal(canModerate({ role: "admin", suspended: true }), false);
    assert.equal(canModerate(null), false);
  });
});
