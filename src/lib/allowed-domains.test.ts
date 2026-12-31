import assert from "node:assert/strict";
import { describe, it } from "node:test";
import astroConfig from "../../astro.config.mjs";

const allowedDomains = astroConfig.security?.allowedDomains ?? [];

function hostnameAllowed(host: string): boolean {
  return allowedDomains.some((pattern) => {
    if (pattern.protocol && pattern.protocol !== "https") return false;
    const hostname = pattern.hostname ?? "";
    if (hostname.startsWith("**.")) {
      const suffix = hostname.slice(2);
      return host.endsWith(suffix) && host !== suffix.slice(1);
    }
    return host === hostname;
  });
}

describe("Astro allowedDomains for form POSTs", () => {
  it("keeps the same-origin check enabled", () => {
    assert.equal(astroConfig.security?.checkOrigin, true);
  });

  it("trusts the public site and Vercel preview hosts", () => {
    assert.equal(hostnameAllowed("papersquishytemplates.com"), true);
    assert.equal(hostnameAllowed("www.papersquishytemplates.com"), true);
    assert.equal(hostnameAllowed("paper-squishy-templates.vercel.app"), true);
    assert.equal(
      hostnameAllowed("paper-squishy-templates-git-cursor-example-yamada-project.vercel.app"),
      true,
    );
  });

  it("does not trust unrelated hosts", () => {
    assert.equal(hostnameAllowed("localhost"), false);
    assert.equal(hostnameAllowed("evil.example"), false);
    assert.equal(hostnameAllowed("papersquishytemplates.com.evil.example"), false);
  });
});

