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
