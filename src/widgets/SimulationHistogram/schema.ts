import { z } from "zod";

export const exampleLimit = 3;

export const simulationHistogramSchema = z
  .object({
    simulation: z.literal("longest-run"),
    runs: z.int().min(1).max(10_000),
    params: z.object({ length: z.int().min(1).max(100) }),
    threshold: z.int().positive(),
    markFrom: z.string().trim().min(1).optional(),
  })
  .refine(({ threshold, params }) => threshold <= params.length, {
    message: "The threshold must fit within one sequence.",
    path: ["threshold"],
  });

export const simulationHistogramValueSchema = z.union([
  z.int().nonnegative(),
  z.object({ examplesShown: z.int().min(1).max(exampleLimit) }),
]);
export type SimulationHistogramValue = z.infer<
  typeof simulationHistogramValueSchema
>;
export type SimulationHistogramConfig = z.infer<
  typeof simulationHistogramSchema
>;
