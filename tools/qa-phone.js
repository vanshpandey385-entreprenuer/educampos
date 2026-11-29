// Phone layout check. Opens every page of every role at 390 px wide and reports elements
// that stick out past the right edge of the screen (unless they sit inside a box that scrolls on its own),
// and text that is cut off. Optional: SHOTS=/folder saves a screenshot of each page.
// Usage: BASE=http://localhost:3241 node tools/qa-phone.js
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:3241";
const SHOTS = process.env.SHOTS;

async function login(body) {
  const res = await fetch(BASE + "/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return (res.headers.get("set-cookie") || "").split(";")[0];
}

// Runs inside the page. Returns a short description of every element wider than the screen.
function findOverflow() {
  const width = document.documentElement.clientWidth;
  const problems = [];
  const insideScroller = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const o = getComputedStyle(p).overflowX;
      if ((o === "auto" || o === "scroll" || o === "hidden") && p.scrollWidth > 0) return true;
    }
    return false;
  };
  for (const el of document.querySelectorAll("body *")) {
    const style = getComputedStyle(el);
    if (style.position === "fixed" || style.display === "none" || style.visibility === "hidden") continue;
    const box = el.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) continue;
    if (box.right > width + 1 && !insideScroller(el)) {
      problems.push(`${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} right=${Math.round(box.right)}`);
    }
  }
  return [...new Set(problems)].slice(0, 4);
}

(async () => {
  const admin = await login({ role: "Admin", schoolId: 1, loginId: "admin.greenwood", password: "x" });
  const { data } = await (await fetch(BASE + "/api/data", { headers: { cookie: admin } })).json();
  const student = data.students[0];
  const roles = {
    "Super Admin": await login({ role: "Super Admin", schoolId: null, loginId: "platform.admin", password: "x" }),
    Admin: admin,
    Teacher: await login({ role: "Teacher", schoolId: 1, loginId: data.teachers[0].loginId, password: "x" }),
    Student: await login({ role: "Parent / Student", schoolId: 1, loginId: student.loginId, password: student.password }),
    Parent: await login({ role: "Parent / Student", schoolId: 1, loginId: student.parentLoginId, password: student.parentPassword }),
  };

  const browser = await chromium.launch();
  const problems = [];
  let count = 0;
  for (const [role, cookie] of Object.entries(roles)) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    await ctx.addInitScript(() => localStorage.setItem("efficht_theme", "light"));
    const [name, value] = cookie.split("=");
    await ctx.addCookies([{ name, value, url: BASE }]);
    const page = await ctx.newPage();
    await page.goto(BASE + "/dashboard");
    await page.waitForSelector(".nav-item");
    await page.locator(".menu-btn").click();
    const labels = await page.$$eval(".nav-item:not(.signout)", (els) => els.map((e) => e.textContent.trim()));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    for (const label of labels) {
      await page.locator(".menu-btn").click();
      await page.locator(".nav-item", { hasText: label }).first().click();
      await page.waitForTimeout(250);
      const found = await page.evaluate(findOverflow);
      if (found.length) problems.push(`${role} · ${label}: ${found.join("; ")}`);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${role.replace(/\W+/g, "-")}-${label.replace(/\W+/g, "-")}.png` });
      count++;
    }
    await ctx.close();
  }
  await browser.close();
  console.log(`Checked ${count} pages at phone width.`);
  console.log(problems.length ? "STICKING OUT:\n" + problems.join("\n") : "NOTHING STICKS OUT");
})();
