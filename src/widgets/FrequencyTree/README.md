# FrequencyTree

Split the people tested into two branches and find the share of positive results that came from people with the condition.

- `labels` names the population, both groups, and both test results.
- `expected` holds the four whole-person counts entered by the learner. The probability library supplies the two negative counts, total positives, and the final proportion.

Each branch is labeled and keyboard-accessible. After **Check counts**, a dashed border and an inline message identify each incorrect field. Focus moves to the first one. When all four counts are correct, the tree shows the negative counts and the final answer as a count and percentage.

![The completed tree with both branches and the result 9 out of 98](gallery.png)
