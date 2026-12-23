const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");

const Member = require("../models/Member");
const { createApp } = require("../app");
const { signMemberToken } = require("../middleware/auth");
const {
  hashString,
  generateMemberId,
  formatRegisteredDate,
  escapeRegex,
} = require("../utils/memberHelpers");

/**
 * Starts the Express app on an ephemeral port and runs an async callback against it.
 */
async function withTestServer(fn) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("memberHelpers produce deterministic IDs and escaped regexes", () => {
  const h1 = hashString("VYBE-26|612403042");
  const h2 = hashString("VYBE-26|612403042");
  assert.equal(h1, h2);

  const memberId = generateMemberId("VYBE-26|612403042");
  assert.match(memberId, /^VYBE-\d{6}$/);

  assert.equal(escapeRegex("a.b+c?"), "a\\.b\\+c\\?");
  assert.ok(formatRegisteredDate(new Date("2026-12-17T00:00:00Z")).includes("2026"));
});

test("Member schema validates required fields, hashes passcodes, and hides secrets in toPublicJSON", async () => {
  const passcodeHash = await Member.hashPasscode("vybe@26");
  const doc = new Member({
    memberId: "VYBE-123456",
    memberCode: "VYBE-123456",
    userId: "rohan",
    name: "Rohan Kulkarni",
    mis: "612403042",
    year: "S.Y.",
    track: "AI & Applied Intelligence",
    passcodeHash,
    qrSeed: "VYBE-26|612403042|Rohan",
  });

  await doc.validate();

  assert.equal(await doc.verifyPasscode("vybe@26"), true);
  assert.equal(await doc.verifyPasscode("wrong"), false);

  const publicJson = doc.toPublicJSON();
  assert.equal(publicJson.memberId, "VYBE-123456");
  assert.equal(publicJson.userId, "rohan");
  assert.equal("passcodeHash" in publicJson, false);

  const token = signMemberToken(doc);
  assert.equal(typeof token, "string");
  assert.equal(token.split(".").length, 3);
});

test("Member schema rejects invalid academic year values", async () => {
  const doc = new Member({
    memberId: "VYBE-999999",
    name: "Test User",
    mis: "999999",
    year: "Invalid Year",
    track: "Systems & Open Source",
    passcodeHash: "hash",
    qrSeed: "seed-999999",
  });

  await assert.rejects(() => doc.validate(), /Year must be one of/);
});

test("Express app serves /api/health, static sites, 401 on protected routes, and 404 on unknown API routes", async () => {
  await withTestServer(async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthBody = await healthRes.json();
    assert.equal(healthBody.status, "ok");
    assert.equal(healthBody.service, "vybe-coep-backend");

    const meRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(meRes.status, 401);
    const meBody = await meRes.json();
    assert.match(meBody.error, /token/i);

    const missingApiRes = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(missingApiRes.status, 404);
    const missingApiBody = await missingApiRes.json();
    assert.match(missingApiBody.error, /Route not found/);

    const mainSiteRes = await fetch(`${baseUrl}/`);
    assert.equal(mainSiteRes.status, 200);
    const mainHtml = await mainSiteRes.text();
    assert.match(mainHtml, /VYBE '26/);

    const portalRes = await fetch(`${baseUrl}/portal/`);
    assert.equal(portalRes.status, 200);
    const portalHtml = await portalRes.text();
    assert.match(portalHtml, /VYBE LOGIN/);
  });
});
