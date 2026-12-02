# 0002 Pass explicit seeds to simulations

## Context

Lessons need repeatable simulation results for the same lesson and step. The PRD's daily share simulation sketch omits how the seed enters the function.

## Decision

Pass the seed as the last argument to public simulation functions, including `simulateDailyShares(n, days, p, seed)`. Derive step seeds from the lesson seed and step ID with `deriveSeed`. Each simulation starts a local Mulberry32 stream with `createRng`.

## Consequences

Tests and widgets can replay a simulation from its arguments alone. The caller supplies a new seed for each “Run again” action. The generator and seed derivation use unsigned 32-bit values, and their tested sequences form part of the replay behavior.
