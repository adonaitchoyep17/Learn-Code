import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isNotFoundError } from "./errors.js";

describe("isNotFoundError", () => {
  it("détecte status 404 et code NOT_FOUND", () => {
    assert.equal(isNotFoundError({ status: 404, code: "NOT_FOUND" }), true);
    assert.equal(isNotFoundError({ status: 404, code: "HTTP_404" }), true);
    assert.equal(isNotFoundError({ status: 500, code: "NOT_FOUND" }), true);
    assert.equal(isNotFoundError({ status: 500, code: "INTERNAL" }), false);
    assert.equal(isNotFoundError(null), false);
  });
});
