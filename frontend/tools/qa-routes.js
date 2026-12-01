// Route checks: direct URLs, refresh, back/forward, 404, redirects, role guards.
// Usage: BASE=http://localhost:3241 node tools/qa-routes.js
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:3241";
let fails = 0;
const check = (name, ok) => {
  console.log((ok ? "PASS " : "FAIL ") + name);
  if (!ok) fails++;
};
const path = (page) => new URL(page.url()).pathname;
async function login(page, tab) {
  await page.goto(BASE + "/login");
  await page.waitForSelector(".login-form");
  if (tab) await page.getByRole("tab", { name: tab }).click();
  await page.getByText("Fill demo credentials").click();
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: /^Sign in/ }).click();
  await page.waitForSelector(".nav-item");
}
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 860 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // signed out
  await page.goto(BASE + "/students");
  await page.waitForSelector(".login-form");
  check("signed out /students -> /login", path(page) === "/login");
  await page.goto(BASE + "/");
  await page.waitForSelector(".login-form");
  check("signed out / -> /login", path(page) === "/login");

  // admin
  await login(page, "Admin");
  check("login lands on /dashboard", path(page) === "/dashboard");
  await page.locator(".nav-item", { hasText: "Students" }).first().click();
  await page.waitForURL("**/students");
  check("menu click changes address to /students", path(page) === "/students");
  check("sidebar link is a real link", (await page.locator('a.nav-item[href="/students"]').count()) === 1);
  await page.reload();
  await page.waitForSelector(".nav-item");
  check("refresh keeps /students", path(page) === "/students" && (await page.locator("h1").first().innerText()) === "Students");
  await page.goto(BASE + "/teacher-attendance");
  await page.waitForSelector(".nav-item");
  check("direct URL /teacher-attendance opens it", (await page.locator("h1").first().innerText()).includes("Teacher attendance"));
  await page.goBack();
  await page.waitForTimeout(500);
  check("back button goes to /students", path(page) === "/students");
  await page.goForward();
  await page.waitForTimeout(500);
  check("forward button goes to /teacher-attendance", path(page) === "/teacher-attendance");
  await page.goto(BASE + "/not-a-page");
  check("unknown URL shows a 404 page", (await page.locator("body").innerText()).includes("Page not found"));
  const apiRes = await page.request.get(BASE + "/api/nothing");
  check("unknown /api address is 404", apiRes.status() === 404);
  await page.goto(BASE + "/marks");
  await page.waitForTimeout(800);
  check("admin opening a teacher-only page -> /dashboard", path(page) === "/dashboard");
  await page.goto(BASE + "/login");
  await page.waitForTimeout(800);
  check("signed-in /login -> /dashboard", path(page) === "/dashboard");
  await page.locator(".nav-item.signout").click();
  await page.waitForSelector(".login-form");
  check("sign out -> /login", path(page) === "/login");

  // other roles
  for (const [tab, own, foreign] of [
    ["Teacher", "/marks", "/students"],
    ["Parent / Student", "/fees", "/transport"],
  ]) {
    const c2 = await browser.newContext({ viewport: { width: 1360, height: 860 } });
    const p2 = await c2.newPage();
    await login(p2, tab);
    await p2.goto(BASE + own);
    await p2.waitForSelector(".nav-item");
    check(`${tab} direct ${own}`, path(p2) === own);
    await p2.goto(BASE + foreign);
    await p2.waitForTimeout(900);
    check(`${tab} blocked from ${foreign}`, path(p2) === "/dashboard");
    await c2.close();
  }
  // super admin
  const c3 = await browser.newContext({ viewport: { width: 1360, height: 860 } });
  const p3 = await c3.newPage();
  await p3.goto(BASE + "/login");
  await p3.getByText("Platform staff sign in").click();
  await p3.getByText("Fill demo credentials").click();
  await p3.waitForTimeout(400);
  await p3.getByRole("button", { name: /^Sign in/ }).click();
  await p3.waitForSelector(".nav-item");
  await p3.goto(BASE + "/approvals");
  await p3.waitForSelector(".nav-item");
  check("Super Admin direct /approvals", path(p3) === "/approvals");
  await p3.goto(BASE + "/students");
  await p3.waitForTimeout(900);
  check("Super Admin blocked from /students", path(p3) === "/dashboard");
  check("no page errors", errors.length === 0);
  if (errors.length) console.log(errors);
  await browser.close();
  console.log(fails ? `${fails} FAILED` : "ALL PASSED");
  process.exit(fails ? 1 : 0);
})();
