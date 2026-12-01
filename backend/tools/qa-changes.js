// Checks the newest changes in a real browser and through the API:
//   page addresses, Feature control tabs, Admin menu without Homework, the notification list on a phone,
//   fee structure per class, and clickable student names.
// Use on a fresh database.  Usage: BASE=http://localhost:3241 node tools/qa-changes.js
const { chromium } = require("playwright");
const BASE = process.env.BASE || "http://localhost:3241";

let failures = 0;
const check = (ok, message) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${message}`);
  if (!ok) failures++;
};

async function login(body) {
  const res = await fetch(BASE + "/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return (res.headers.get("set-cookie") || "").split(";")[0];
}
async function getData(cookie) {
  return (await (await fetch(BASE + "/api/data", { headers: { cookie } })).json()).data;
}
async function patch(cookie, body) {
  const res = await fetch(BASE + "/api/data", {
    method: "PATCH",
    headers: { "content-type": "application/json", cookie },
    body: JSON.stringify({ patch: body }),
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}
async function openAs(browser, cookie, path, viewport = { width: 1360, height: 860 }) {
  const ctx = await browser.newContext({ viewport });
  const [name, value] = cookie.split("=");
  await ctx.addCookies([{ name, value, url: BASE }]);
  const page = await ctx.newPage();
  await page.goto(BASE + path);
  await page.waitForSelector(".nav-item");
  return { ctx, page };
}
const pathOf = (page) => new URL(page.url()).pathname;
const menu = (page, label) => page.locator(".nav-item", { hasText: label }).first();

(async () => {
  const admin = await login({ role: "Admin", schoolId: 1, loginId: "admin.greenwood", password: "x" });
  const data = await getData(admin);
  const sixth = data.students.filter((s) => /^6 /.test(s.cls));
  const parentOf = (s) =>
    login({ role: "Parent / Student", schoolId: 1, loginId: s.parentLoginId, password: s.parentPassword });
  const browser = await chromium.launch();

  /* ───── 1. Page addresses ───── */
  {
    const { ctx, page } = await openAs(browser, admin, "/fees");
    check(pathOf(page) === "/fees", "opening /fees stays on /fees");
    check((await page.locator("h1").first().innerText()).includes("Fees"), "/fees shows the Fees page");
    await menu(page, "Students").click();
    check(pathOf(page) === "/students", "menu click changes the address to /students");
    await page.goBack();
    await page.waitForTimeout(300);
    check(pathOf(page) === "/fees", "Back button returns to /fees");
    await menu(page, "Overview").click();
    check(pathOf(page) === "/dashboard", "Overview is /dashboard");
    await page.goto(BASE + "/nonsense");
    await page.waitForSelector(".nav-item");
    check(pathOf(page) === "/dashboard", "an unknown address falls back to /dashboard");
    await page.goto(BASE + "/homework");
    await page.waitForSelector(".nav-item");
    check(pathOf(page) === "/dashboard", "Admin has no /homework page any more");
    check(
      (await page.locator(".nav-item", { hasText: "Homework" }).count()) === 0,
      "Admin menu has no Homework item",
    );
    await page.reload();
    await page.waitForSelector(".nav-item");
    check(pathOf(page) === "/dashboard", "refresh keeps the page");
    await ctx.close();

    const anon = await browser.newContext();
    const p2 = await anon.newPage();
    await p2.goto(BASE + "/fees");
    await p2.waitForSelector("form, .login, button");
    await p2.waitForTimeout(500);
    check(pathOf(p2) === "/login", "signed out, any address shows /login");
    await anon.close();

    const res = await fetch(BASE + "/api/nothing");
    check(res.status === 404, "an unknown /api address is a 404");
  }

  /* ───── 2. Feature control ───── */
  {
    const superAdmin = await login({
      role: "Super Admin",
      schoolId: null,
      loginId: "platform.admin",
      password: "x",
    });
    const { ctx, page } = await openAs(browser, superAdmin, "/modules");
    check(pathOf(page) === "/modules", "Feature control has its own address");
    const tabs = await page.locator("[role=tab]").allInnerTexts();
    check(
      ["Parents / Students", "Teachers", "Admins"].every((t) => tabs.includes(t)),
      `three buttons shown (${tabs.join(", ")})`,
    );
    await page.getByRole("tab", { name: "Admins" }).click();
    const adminRows = await page.locator(".feature-group .mini-list b").allInnerTexts();
    check(
      adminRows.includes("Students") && !adminRows.includes("Homework"),
      "Admins tab lists Admin features, no Homework",
    );
    await page.getByRole("tab", { name: "Teachers" }).click();
    const teacherRows = await page.locator(".feature-group .mini-list b").allInnerTexts();
    check(
      teacherRows.includes("Homework") && teacherRows.includes("My classes"),
      "Teachers tab lists teacher features",
    );
    await page.locator('input[aria-label^="Study materials for Teachers"]').evaluate((el) => el.click());
    await page.waitForTimeout(1200);
    const school = (await getData(admin)).schools.find((s) => s.id === 1);
    check(
      (school.off || []).includes("Teacher:resources"),
      "switching a teacher feature off is saved for that role only",
    );
    const teacher = await login({
      role: "Teacher",
      schoolId: 1,
      loginId: data.teachers[0].loginId,
      password: "x",
    });
    const t = await openAs(browser, teacher, "/dashboard");
    check(
      (await menu(t.page, "Study materials").count()) === 0,
      "the teacher no longer sees Study materials",
    );
    await t.ctx.close();
    const a = await openAs(browser, admin, "/dashboard");
    check((await menu(a.page, "Study materials").count()) === 1, "the admin still sees Study materials");
    await a.ctx.close();
    // put it back
    await page.locator('input[aria-label^="Study materials for Teachers"]').evaluate((el) => el.click());
    await page.waitForTimeout(1200);
    await ctx.close();
  }

  /* ───── 3. Notifications on a phone ───── */
  {
    const { ctx, page } = await openAs(browser, admin, "/dashboard", { width: 390, height: 844 });
    const badge = Number(await page.locator(".notification-count").innerText());
    await page.locator(".bell").click();
    const rows = await page.locator(".notification-pop .pop-row").count();
    const box = await page.locator(".notification-pop").boundingBox();
    check(rows === badge, `bell shows ${badge}, list has ${rows} rows`);
    check(box.y + box.height <= 844, "the notification list fits inside the phone screen (it scrolls)");
    const scrollable = await page
      .locator(".notification-pop")
      .evaluate((el) => el.scrollHeight >= el.clientHeight);
    check(scrollable, "the list can be scrolled");
    await ctx.close();
  }

  /* ───── 4. Fee structure per class ───── */
  {
    const target = sixth.find((s) => data.fees.find((f) => f.studentId === s.id && f.status !== "Paid"));
    const paidOne = sixth.find((s) => data.fees.find((f) => f.studentId === s.id && f.status === "Paid"));
    const paidBefore = data.fees.find((f) => f.studentId === paidOne.id).amount;
    const { ctx, page } = await openAs(browser, admin, "/fees");
    await page.getByRole("tab", { name: "Fee structure" }).click();
    await page.locator('input[aria-label="Monthly fee for Class 6"]').fill("4100");
    await page.locator('input[aria-label="Term fee for Class 6"]').fill("9000");
    await page.getByRole("button", { name: /Save 1 change/ }).click();
    await page.waitForTimeout(1200);
    const after = await getData(admin);
    const row = after.feeStructure.find((r) => r.grade === 6);
    check(row && row.monthly === 4100 && row.term === 9000, "Class 6 fee saved (monthly 4100, term 9000)");
    check(after.feeStructure.filter((r) => r.grade === 6).length === 1, "one fee per class, not per section");
    const unpaid = after.fees.filter((f) => sixth.some((s) => s.id === f.studentId) && f.status !== "Paid");
    check(
      unpaid.length > 0 && unpaid.every((f) => f.amount === 9000),
      `all ${unpaid.length} unpaid Class 6 accounts now owe 9000`,
    );
    check(
      after.fees.find((f) => f.studentId === paidOne.id).amount === paidBefore,
      "a student who already paid keeps the paid amount",
    );
    const otherGrade = after.fees.filter((f) =>
      data.students.find((s) => s.id === f.studentId && /^7 /.test(s.cls)),
    );
    check(
      otherGrade.every((f) => f.amount === data.fees.find((x) => x.id === f.id).amount),
      "other classes are unchanged",
    );
    await ctx.close();

    const parent = await parentOf(target);
    const p = await openAs(browser, parent, "/fees");
    await p.page.waitForSelector(".month");
    check(
      (await p.page.locator(".month b").first().innerText()).includes("4,100"),
      "the parent's monthly schedule shows the new fee",
    );
    const denied = await patch(parent, {
      feeStructure: [{ id: 1, schoolId: 1, grade: 6, monthly: 1, term: 1 }],
    });
    check(denied.status === 403, `a parent cannot change the fee structure (${denied.status})`);
    await p.ctx.close();

    const bad = await patch(admin, {
      feeStructure: [{ id: 1, schoolId: 1, grade: 13, monthly: 100, term: 100 }],
    });
    check(bad.status === 403 && /Class 1 to Class 12/.test(bad.body.error || ""), "a fee for Class 13 is rejected");
    const bad2 = await patch(admin, {
      feeStructure: [{ id: 1, schoolId: 1, grade: 6, monthly: -5, term: 100 }],
    });
    check(bad2.status === 403 && /between 0/.test(bad2.body.error || ""), "a negative fee is rejected");
  }

  /* ───── 5. Clickable student names ───── */
  {
    for (const [path, label] of [
      ["/students", "Students"],
      ["/fees", "Fees"],
      ["/attendance", "Student attendance"],
    ]) {
      const { ctx, page } = await openAs(browser, admin, path);
      if (path === "/attendance") await page.locator(".class-card").first().click();
      await page.waitForSelector(".name-link");
      await page.locator(".name-link").first().click();
      await page.waitForSelector("[role=dialog]");
      const text = await page.locator("[role=dialog]").innerText();
      check(
        /STUDENT PROFILE/i.test(text) && /Attendance/.test(text),
        `${label}: clicking a student name opens the profile`,
      );
      await ctx.close();
    }
    const teacher = await login({
      role: "Teacher",
      schoolId: 1,
      loginId: data.teachers[0].loginId,
      password: "x",
    });
    const { ctx, page } = await openAs(browser, teacher, "/classes");
    check((await page.locator(".name-link").count()) === 0, "teachers see plain names (no profile links)");
    await ctx.close();
  }

  await browser.close();
  console.log(failures ? `\n${failures} CHECK(S) FAILED` : "\nALL CHECKS PASSED");
  process.exit(failures ? 1 : 0);
})();
