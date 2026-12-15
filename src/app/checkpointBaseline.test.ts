// @vitest-environment jsdom
import { beforeEach, expect, test } from "vitest";
import { writeProgress } from "../engine/storage";
import {
  attemptBaseline,
  currentBaseline,
  saveAttemptBaseline,
} from "./checkpointBaseline";

beforeEach(() => localStorage.clear());

test("a quick check taken later cannot become the baseline of an attempt already in progress", () => {
  expect(attemptBaseline()).toBeNull();
  saveAttemptBaseline(null);
  writeProgress("checkpoint", { first: { value: "answer" } });
  writeProgress("quick-check", {
    baseline: {
      result: { complete: true, value: { "gamblers-fallacy": "half" } },
    },
  });
  expect(attemptBaseline()).toBeNull();
  expect(currentBaseline()).toEqual({ "gamblers-fallacy": "half" });
  writeProgress("checkpoint", {});
  expect(attemptBaseline()).toEqual({ "gamblers-fallacy": "half" });
});
