# 0003 Round natural-frequency groups first

## Context

The prevalence slider can produce fractional expected counts. At 0.16% prevalence in a crowd of 1,000, there are 1.6 expected cases. With 90% sensitivity, rounding the group first yields two true positives. Applying sensitivity to 1.6 first yields one after rounding.

## Decision

Round the number with the condition and use the rest of the population for the other group. Round the positive count within each group and assign the remaining people in that group to negative results. Compute the chance given a positive from these rounded positive counts. Use `null` for the proportion when there are zero positives.

## Consequences

The population splits cleanly into groups, and the percentages agree with the dots and tree counts learners can see. At low prevalence, adding one person can noticeably change the displayed chance. The four PRD examples use whole-person group sizes and retain their specified counts.
