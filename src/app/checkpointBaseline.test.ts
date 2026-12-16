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

test("a late quick check does not change the timing stored for a checkpoint", async () => {
  const { startTiming, currentTiming, attemptTiming, saveAttemptTiming } =
    await import("./checkpointBaseline");
  startTiming();
  expect(currentTiming()).toBe("early");
  saveAttemptTiming(currentTiming());
  writeProgress("checkpoint", { first: { value: "test" } });
  startTiming();
  expect(currentTiming()).toBe("late");
  expect(attemptTiming()).toBe("early");
});

test("resuming keeps timing but resetting after practice marks the new attempt late", async () => {
  const { startTiming, restartTiming, currentTiming } =
    await import("./checkpointBaseline");
  startTiming();
  writeProgress("quick-check", { baseline: { value: { answers: {} } } });
  writeProgress("streaks", { sequence: { value: "HT" } });
  startTiming();
  expect(currentTiming()).toBe("early");
  restartTiming();
  expect(currentTiming()).toBe("late");
});
