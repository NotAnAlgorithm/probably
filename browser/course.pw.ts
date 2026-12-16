import { expect, test, type Locator, type Page } from "@playwright/test";
import axe from "axe-core";
declare global {
  interface Window {
    axe: typeof axe;
  }
}
test.beforeEach(async ({ page }, info) => {
  expect(
    await page.evaluate(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    ),
  ).toBe(info.project.name === "phone");
});

async function audit(page: Page) {
  await page.addScriptTag({ content: axe.source });
  const failures = await page.evaluate(async () => {
    const result = await window.axe.run({
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
      },
    });
    return result.violations.map((v) => [
      v.id,
      v.nodes[0].target,
      v.nodes[0].failureSummary,
    ]);
  });
  expect.soft(failures).toEqual([]);
  expect
    .soft(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
    .toBe(true);
}
const keyboardOnly = new WeakSet<Page>();
async function reach(target: Locator) {
  const page = target.page();
  await expect(target).toBeVisible();
  for (let i = 0; i < 60; i++) {
    const state = await target.evaluate((el) => {
      const current = document.activeElement;
      if (current === el) return "ready";
      if (
        el instanceof HTMLInputElement &&
        el.type === "radio" &&
        current instanceof HTMLInputElement &&
        el.name === current.name
      )
        return "group";
      return "tab";
    });
    if (state === "ready") return;
    await page.keyboard.press(state === "group" ? "ArrowRight" : "Tab");
  }
  throw new Error("Keyboard could not reach " + target);
}
async function activate(target: Locator) {
  if (!keyboardOnly.has(target.page())) return target.click();
  await reach(target);
  await target.page().keyboard.press("Space");
}
async function select(target: Locator) {
  if (!keyboardOnly.has(target.page())) return target.check();
  await reach(target);
  if (!(await target.isChecked())) await target.page().keyboard.press("Space");
}
async function enter(target: Locator, value: string) {
  if (!keyboardOnly.has(target.page())) return target.fill(value);
  await reach(target);
  await target.page().keyboard.press("Control+a");
  await target.page().keyboard.type(value);
}
const button = (p: Page, name: string) =>
  activate(p.getByRole("button", { name, exact: true }).last());
const radio = (p: Page, name: string) =>
  select(p.getByRole("radio", { name, exact: true }).last());
async function fill(p: Page, answers: string[]) {
  for (const [i, value] of answers.entries())
    await enter(p.getByRole("textbox").nth(i), value);
}
async function estimate(p: Page) {
  if (keyboardOnly.has(p)) await reach(p.getByRole("slider"));
  else await p.getByRole("slider").focus();
  await p.keyboard.press("End");
  await radio(p, "Fairly sure");
  await button(p, "Lock in my guess");
}
async function choices(p: Page, n: number) {
  for (let i = 0; i < n; i++) {
    await select(p.getByRole("radio").first());
    await button(p, "Check my answer");
    await activate(
      p.getByRole("button", {
        name: /^(Go to next step|Next question|Read the recap)$/,
      }),
    );
  }
}
async function streaks(p: Page) {
  const heads = p.getByRole("button", { name: "Heads", exact: true });
  if (keyboardOnly.has(p)) await reach(heads);
  else await heads.focus();
  await p.keyboard.type("ht".repeat(15));
  await button(p, "Lock in my sequence");
  await estimate(p);
  for (const name of [
    "Simulate 30 flips",
    "Simulate another trial",
    "Simulate another trial",
    "Simulate the remaining 997 trials",
    "Continue",
    "Continue",
  ])
    await button(p, name);
  await choices(p, 1);
  for (let i = 0; i < 3; i++) {
    await radio(p, "Sequence A");
    await button(p, "Check my pick");
    await button(p, i === 2 ? "Continue" : "Next round");
  }
  await choices(p, 4);
}
async function guess(p: Page) {
  await select(p.getByRole("radio").nth(1));
  await radio(p, "Certain (99%)");
  await button(p, "Lock in my answer");
}
async function hospitals(p: Page) {
  await guess(p);
  await button(p, "Change one birth at each hospital");
  await button(p, "Full year");
  await button(p, "Continue");
  await button(p, "Continue");
  await radio(p, "Wider");
  await button(p, "Lock in my prediction");
  await button(p, "100");
  await p.reload();
  await expect(p.getByRole("slider")).toHaveValue("100");
  await button(p, "Continue");
  await choices(p, 4);
}
async function clinic(p: Page) {
  await guess(p);
  for (const group of [
    "With flu",
    "With fever",
    "All patients",
    "Without flu",
  ]) {
    await radio(p, group);
    const last = group === "Without flu";
    await button(
      p,
      last ? "Without flu, With fever: 120" : "With flu, With fever: 160",
    );
    await button(p, "Check my answer");
    await button(p, last ? "Continue" : "Next question");
  }
  for (const name of ["Continue", "Group by fever", "Continue"])
    await button(p, name);
  for (const option of await p
    .getByRole("radio", { name: "Valid", exact: true })
    .all())
    await select(option);
  await button(p, "Check my answers");
  await button(p, "Go to next step");
  await choices(p, 2);
}
async function luma(p: Page) {
  await estimate(p);
  await expect(p.getByText("9 out of 98")).toHaveCount(0);
  for (const value of ["10", "9", "89"]) {
    await enter(p.getByRole("spinbutton"), value);
    await button(p, "Set count");
    await button(p, value === "89" ? "Continue" : "Next group");
  }
  await radio(p, "9 and 89");
  await button(p, "Group positive results");
  await expect(p.getByText("9 out of 98")).toBeVisible();
  await button(p, "Continue");
  await fill(p, ["10", "9", "990", "89"]);
  await button(p, "Check counts");
  await radio(p, "Without Luma");
  await button(p, "Continue");
  await choices(p, 1);
  await button(p, "Use 0% as my estimate");
  await button(p, "Lock in my estimate");
  await button(p, "1 in 5");
  await button(p, "Continue");
  for (const counts of [
    ["49", "68"],
    ["90", "45", "135"],
  ]) {
    await fill(p, counts);
    await button(p, "Check counts");
    await choices(p, 1);
  }
  await select(p.getByRole("radio").last());
  await radio(p, "29%");
  await button(p, "Check my answer");
  await button(p, "Read the recap");
}
async function checkpoint(p: Page) {
  for (let i = 0; i < 8; i++) {
    if (await p.getByRole("textbox").count()) {
      await fill(p, ["9", "30", "39"]);
      await button(p, "Use these counts");
    }
    await guess(p);
  }
  for (let i = 0; i < 7; i++) await button(p, "Next answer");
  await button(p, "See the summary");
  await button(p, "Continue");
  await button(p, "Read the recap");
}
const lessons = {
  streaks: streaks,
  "small-samples": hospitals,
  "out-of-whom": clinic,
  "positive-test": luma,
  checkpoint: checkpoint,
};
for (const [slug, complete] of Object.entries(lessons)) {
  test(slug, async ({ page }) => {
    await page.goto("./#/learn/" + slug);
    await expect(page.locator("article h1")).toBeFocused();
    await audit(page);
    await complete(page);
    await expect(page.getByRole("heading", { name: "Recap" })).toBeVisible();
    await audit(page);
  });
}
test("course from the optional baseline", async ({ page }) => {
  await page.goto("./");
  await audit(page);
  await page.getByText("Take the quick check").click();
  for (let i = 0; i < 5; i++) {
    await page.getByRole("radio").first().check();
    await button(page, i === 4 ? "Finish quick check" : "Next question");
  }
  await page.getByText("Start the first lesson").click();
  for (const [slug, complete] of Object.entries(lessons)) {
    await expect(page.locator("article h1")).toBeFocused();
    await expect(page.locator("article h1")).toBeInViewport();
    await complete(page);
    if (slug !== "checkpoint")
      await page.getByRole("link", { name: /^Continue to/ }).click();
  }
  await expect(page.getByText("Matching questions")).toBeVisible();
  await expect(page.getByText(/compare two attempts/)).toHaveCount(0);
  await audit(page);
  await page.getByText("Back to the course").click();
  await expect(page.getByRole("link", { name: /Completed/ })).toHaveCount(5);
});
test("homepage starts the build with one commitment", async ({ page }) => {
  await page.goto("./");
  await estimate(page);
  await expect(page.getByRole("spinbutton")).toBeVisible();
  await expect(page.getByText("9 out of 98")).toHaveCount(0);
});

test("keyboard through every investigation", async ({ page }) => {
  test.setTimeout(180000);
  keyboardOnly.add(page);
  await page.goto("./#/learn/streaks");
  for (const [slug, complete] of Object.entries(lessons)) {
    await expect(page.locator("article h1")).toBeFocused();
    await complete(page);
    if (slug !== "checkpoint") {
      await reach(page.getByRole("link", { name: /^Continue to/ }));
      await page.keyboard.press("Enter");
    }
  }
  await expect(page.getByRole("heading", { name: "Recap" })).toBeVisible();
});

test("entering a fresh lesson from the scrolled list keeps the setup in view", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("link", { name: "A year at two hospitals" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.getByText(/One hospital has 10 births/)).toBeInViewport();
});

test("the quick check comes first and starting directly remains optional", async ({
  page,
}, info) => {
  await page.goto("./");
  const actions = page.getByRole("navigation", { name: "Course actions" });
  const check = actions.getByRole("link", { name: "Take the quick check" });
  const start = actions.getByRole("link", { name: "Start the course" });
  await expect(check).toHaveAttribute("href", /#\/check$/);
  await expect(start).toBeInViewport();
  const left = await check.boundingBox();
  const right = await start.boundingBox();
  if (info.project.name === "desktop") expect(left!.x).toBeLessThan(right!.x);
  else expect(left!.y).toBeLessThan(right!.y);
  await page.keyboard.press("Tab");
  await expect(check).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(start).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/learn\/streaks$/);
  await button(page, "Heads");
  await page.getByRole("link", { name: "Probably", exact: true }).click();
  await expect(
    actions.getByRole("link", { name: "Continue learning" }),
  ).toHaveAttribute("href", /#\/learn\/streaks$/);
});
