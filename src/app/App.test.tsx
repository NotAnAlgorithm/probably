import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router";
import { expect, test } from "vitest";
import { App } from "./App";

test("renders the course landing page in the shared layout", () => {
  const html = renderToStaticMarkup(
    <StaticRouter location="/">
      <App />
    </StaticRouter>,
  );

  expect(html).toContain("<h1>Thinking in chances</h1>");
  expect(html).toContain("Skip to main content");
});

test("offers the quick check and the five lessons in order", () => {
  const html = renderToStaticMarkup(
    <StaticRouter location="/">
      <App />
    </StaticRouter>,
  );
  expect(html).toContain('href="/check"');
  const slugs = [
    "streaks",
    "small-samples",
    "out-of-whom",
    "positive-test",
    "checkpoint",
  ];
  const indexes = slugs.map((slug) => html.indexOf(`href="/learn/${slug}"`));
  expect(indexes.every((index) => index >= 0)).toBe(true);
  expect(indexes).toEqual([...indexes].sort((a, b) => a - b));
});

test("keeps an unknown hash route on a 404 page with a way back to the course", () => {
  const html = renderToStaticMarkup(
    <StaticRouter location="/missing">
      <App />
    </StaticRouter>,
  );
  expect(html).toContain("Page not found");
  expect(html).toContain("Back to the course");
});
