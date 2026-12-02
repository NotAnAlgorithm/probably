import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { App } from "./App";

test("renders the course heading", () => {
  expect(renderToStaticMarkup(<App />)).toContain(
    "<h1>Thinking in chances</h1>",
  );
});
