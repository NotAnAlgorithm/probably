# SimulationHistogram

Learners reveal the first three fair-coin trials individually. Each shows the flips, highlights a longest streak, and shows where the trial will count. The histogram counts each trial once, by its exact longest streak. The summary adds the bars at or above the threshold.

Set `simulation` to `longest-run`, `params.length` to the number of flips in each sequence, `runs` to the number of sequences, and `threshold` to the minimum streak length of interest. Optional `markFrom` references the earlier SequenceBuilder result.

The first three trials belong to the same seeded simulation as the full histogram. Preview progress and reruns are saved. The threshold has a dashed rule, the learner's bar has an outline, and a live summary and expandable list provide the counts independently of the chart.

![Longest-run histogram with the learner's streak outlined](gallery.png)
