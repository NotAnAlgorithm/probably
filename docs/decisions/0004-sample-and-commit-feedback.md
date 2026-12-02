# 0004 Keep the sample at three steps and defer prediction feedback

## Context

A lesson step holds one widget. M2 introduces four widgets and calls for a three-step sample. Lessons that ask learners to predict before building need to preserve the prediction until the reconcile step.

## Decision

The sample uses PredictSlider, RevealCompare, and ChoiceQuestion. The development gallery exercises StatementSet. A commit-phase ChoiceQuestion shows the locked answer and confidence. The reconcile step reveals correctness. Explain and transfer questions give feedback after submission.

## Consequences

The sample exercises a prediction, a cross-step comparison, and a scored explanation. The gallery and render tests cover StatementSet independently. Deferred choice results can be reused in later lessons and quick checks.
