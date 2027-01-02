import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { visibleChatBody } from "./chatText.js";

describe("texte du chat", () => {
  it("affiche le texte brut et masque un message modéré", () => {
    assert.equal(visibleChatBody({ body: "Bonjour la classe", hidden: false }), "Bonjour la classe");
    assert.equal(
      visibleChatBody({ body: "contenu retiré", hidden: true }),
      "Message masqué par la modération.",
    );
    assert.equal(visibleChatBody({ body: "<b>pas de HTML</b>", hidden: false }), "<b>pas de HTML</b>");
  });
});
