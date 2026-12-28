import { describe, it } from "node:test";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import {
  getTrustedClientIp,
  verifyNetlifyProxySignature,
} from "../src/utils/requestMeta.js";

const SECRET = "netlify-proxy-secret-for-tests-32ch";

function fakeReq({ headers = {}, remoteAddress = "127.0.0.1", ip } = {}) {
  return {
    headers,
    ip: ip ?? remoteAddress,
    socket: { remoteAddress },
  };
}

function signNetlify(payload = {}, secret = SECRET) {
  return jwt.sign(
    {
      iss: "netlify",
      exp: Math.floor(Date.now() / 1000) + 60,
      site_url: "https://academie.example",
      ...payload,
    },
    secret,
    { algorithm: "HS256" },
  );
}

describe("adresse IP de confiance", () => {
  it("ignore un X-Forwarded-For fourni par le client hors proxy de confiance", () => {
    const previous = process.env.TRUST_PROXY;
    process.env.TRUST_PROXY = "false";
    const ip = getTrustedClientIp(
      fakeReq({
        headers: { "x-forwarded-for": "203.0.113.9" },
        remoteAddress: "127.0.0.1",
      }),
    );
    if (previous === undefined) delete process.env.TRUST_PROXY;
    else process.env.TRUST_PROXY = previous;
    assert.equal(ip, "127.0.0.1");
  });

  it("ignore x-nf-client-connection-ip sans signature Netlify valide", () => {
    const previous = process.env.NETLIFY_PROXY_SECRET;
    process.env.NETLIFY_PROXY_SECRET = SECRET;
    const ip = getTrustedClientIp(
      fakeReq({
        headers: {
          "x-nf-client-connection-ip": "198.51.100.20",
          "x-forwarded-for": "198.51.100.20",
        },
        remoteAddress: "127.0.0.1",
      }),
    );
    if (previous === undefined) delete process.env.NETLIFY_PROXY_SECRET;
    else process.env.NETLIFY_PROXY_SECRET = previous;
    assert.equal(ip, "127.0.0.1");
  });

  it("accepte l'IP Netlify seulement si x-nf-sign est valide", () => {
    const previousSecret = process.env.NETLIFY_PROXY_SECRET;
    const previousSite = process.env.NETLIFY_SITE_URL;
    process.env.NETLIFY_PROXY_SECRET = SECRET;
    process.env.NETLIFY_SITE_URL = "https://academie.example";

    const ip = getTrustedClientIp(
      fakeReq({
        headers: {
          "x-nf-sign": signNetlify(),
          "x-nf-client-connection-ip": "198.51.100.20",
          "x-forwarded-for": "203.0.113.9",
        },
        remoteAddress: "127.0.0.1",
      }),
    );

    if (previousSecret === undefined) delete process.env.NETLIFY_PROXY_SECRET;
    else process.env.NETLIFY_PROXY_SECRET = previousSecret;
    if (previousSite === undefined) delete process.env.NETLIFY_SITE_URL;
    else process.env.NETLIFY_SITE_URL = previousSite;
    assert.equal(ip, "198.51.100.20");
  });

  it("refuse une signature Netlify forgée ou expirée", () => {
    assert.equal(verifyNetlifyProxySignature(signNetlify(), SECRET), true);
    assert.equal(verifyNetlifyProxySignature(signNetlify({}, "wrong-secret-wrong-secret-wrong-se"), SECRET), false);
    assert.equal(
      verifyNetlifyProxySignature(
        jwt.sign(
          { iss: "netlify", exp: Math.floor(Date.now() / 1000) - 10 },
          SECRET,
          { algorithm: "HS256" },
        ),
        SECRET,
      ),
      false,
    );
    assert.equal(verifyNetlifyProxySignature("pas-un-jws", SECRET), false);
  });

  it("sur Vercel, utilise l'IP plateforme et ignore un X-Forwarded-For client si les en-têtes Vercel sont présents", () => {
    const previous = process.env.VERCEL;
    process.env.VERCEL = "1";
    const ip = getTrustedClientIp(
      fakeReq({
        headers: {
          "x-real-ip": "192.0.2.10",
          "x-forwarded-for": "203.0.113.9",
          "x-nf-client-connection-ip": "198.51.100.20",
        },
        remoteAddress: "10.0.0.1",
      }),
    );
    if (previous === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = previous;
    assert.equal(ip, "192.0.2.10");
  });
});
