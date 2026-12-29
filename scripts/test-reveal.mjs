// Needs a build first. Starts the real site against the mock sheet and checks every rule.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createBook, SAMPLE_GIFTS, serve } from "./mock-sheet.mjs";

const column = (i) => SAMPLE_GIFTS.map((r) => r[i]);
const book = createBook("test", SAMPLE_GIFTS);
const servers = [await serve(book, 3601), await serve(createBook("different", SAMPLE_GIFTS), 3602),
  await serve(createBook("test", SAMPLE_GIFTS.map((r) => [r[0], r[1], ""])), 3603)];
const html = createServer((_, res) => res.end("<html>Sign in</html>"));
await new Promise((ok) => html.listen(3604, "127.0.0.1", ok));
servers.push(html);

const sites = [];
async function site(port, upstream) {
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
    env: { ...process.env, SHEET_WEBAPP_URL: upstream, SHEET_SHARED_SECRET: "test" }, stdio: "ignore",
  });
  sites.push(child);
  for (let i = 0; i < 80; i++) {
    try { await fetch(`http://127.0.0.1:${port}/`); return (body) => post(port, body); } catch { await new Promise((r) => setTimeout(r, 250)); }
  }
  throw new Error("site did not start");
}
const post = async (port, body) => {
  const r = await fetch(`http://127.0.0.1:${port}/api/reveal`, { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });
  return { status: r.status, ...(await r.json()) };
};
const person = (n, country = "UAE", other = "") => ({ name: `Test ${n}`, email: `test${n}@example.com`, country, other });
const rowsFor = (email) => book.responses.filter((r) => r[2] === email);

let failed = 0;
const check = async (name, run) => {
  try { await run(); console.log("PASS", name); } catch (e) { failed++; console.log("FAIL", name, "\n    ", e.message); }
};

try {
  const [ok, badSecret, noGifts, htmlUp, dead] = await Promise.all([
    site(3611, "http://127.0.0.1:3601/exec"), site(3612, "http://127.0.0.1:3602/exec"),
    site(3613, "http://127.0.0.1:3603/exec"), site(3614, "http://127.0.0.1:3604/"), site(3615, "http://127.0.0.1:3699/"),
  ]);

  for (const [i, country] of ["Egypt", "UAE", "Other"].entries()) {
    await check(`${country}: only its own gifts, and random`, async () => {
      const got = await Promise.all(Array.from({ length: 40 }, (_, n) => ok(person(`${country}${n}`, country, "Jordan"))));
      const gifts = new Set(got.map((g) => g.gift));
      assert.ok([...gifts].every((g) => column(i).includes(g)));
      assert.ok(gifts.size > 1);
    });
  }
  await check("every reveal is recorded with date, name, email, country and gift", async () => {
    const r = await ok(person("rec", "Other", "الأردن"));
    const [row] = rowsFor("testrec@example.com");
    assert.ok(Object.prototype.toString.call(row[0]) === "[object Date]");
    assert.deepEqual([...row].slice(1), ["Test rec", "testrec@example.com", "Jordan", r.gift]);
  });
  await check("same email again: same gift, one row, whatever the capitals, name or country", async () => {
    const first = await ok(person("dup"));
    const again = await ok({ name: "Someone", email: "  TESTdup@Example.com ", country: "Egypt", other: "" });
    assert.equal(first.repeat, false);
    assert.equal(again.repeat, true);
    assert.equal(again.gift, first.gift);
    assert.equal(rowsFor("testdup@example.com").length, 1);
  });
  await check("ten requests at once with one email: one gift, one row", async () => {
    const got = await Promise.all(Array.from({ length: 10 }, () => ok(person("race"))));
    assert.equal(new Set(got.map((g) => g.gift)).size, 1);
    assert.equal(rowsFor("testrace@example.com").length, 1);
  });
  await check("Egypt or UAE typed under Other gets that country's gifts", async () => {
    assert.ok(column(0).includes((await ok(person("a1", "Other", "مصر"))).gift));
    assert.ok(column(1).includes((await ok(person("a2", "Other", "United Arab Emirates"))).gift));
    assert.equal(rowsFor("testa1@example.com")[0][3], "Egypt");
  });
  await check("any email domain is accepted", async () => {
    assert.equal((await ok({ ...person("d"), email: "someone@gmail.com" })).ok, true);
  });
  await check("a formula typed as a name is stored as text", async () => {
    await ok({ ...person("f"), name: "=1+1" });
    assert.equal(rowsFor("testf@example.com")[0][1], "=1+1");
  });
  await check("bad input is refused and not recorded", async () => {
    const before = book.responses.length;
    const bad = [{ ...person(1), name: " " }, { ...person(1), name: "x".repeat(81) }, { ...person(1), email: "no" }, { ...person(1), email: "a@b" },
      { ...person(1), email: "a b@c.com" }, person(1, "Other", ""), person(1, "Mars"), { ...person(1), name: 5 }, "not json", "null", "x".repeat(3000)];
    for (const b of bad) assert.ok([400, 413].includes((await ok(b)).status), JSON.stringify(b).slice(0, 60));
    assert.equal(book.responses.length, before);
  });
  await check("wrong secret, empty gift column, Google sign-in page and no connection give an error and no gift", async () => {
    for (const s of [badSecret, htmlUp, dead]) assert.deepEqual(await s(person("x")), { status: 502, ok: false, code: "ERROR" });
    assert.deepEqual(await noGifts(person("x", "Other", "Jordan")), { status: 502, ok: false, code: "ERROR" });
  });
} finally {
  sites.forEach((s) => s.kill());
  servers.forEach((s) => s.close());
}
console.log(failed ? `${failed} FAILED` : "ALL PASSED");
process.exit(failed ? 1 : 0);
