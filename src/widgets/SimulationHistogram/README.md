# SimulationHistogram

Summarize the longest streaks in repeated fair-coin sequences. The figure uses one bar per streak length and reports how many sequences met the threshold.

Set `simulation` to `longest-run`, `params.length` to the number of flips in each sequence, `runs` to the number of sequences, and `threshold` to the minimum streak length of interest. Optional `markFrom` references the earlier SequenceBuilder result.

Each rerun is derived from the step seed and the saved run number. The threshold has a dashed rule, the learner's bar has an outline, and a live summary and expandable list provide the counts independently of the chart.

![Longest-run histogram with the learner's streak outlined](gallery.png)
