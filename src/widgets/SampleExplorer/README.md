# Sample explorer

Show one year per group on a common 0–100% scale. Each mark represents one simulated day. A ring marks a daily share strictly above the cutoff. Dots are packed in five-percentage-point bands, split at the cutoff, so a ring stays on the higher side even when the cutoff falls inside a band.

Config supplies one or two labeled groups with daily sample size `n`, number of `days`, and trial probability `p`. It also supplies a share-axis label and a common threshold. Each group uses a local seed derived from the step seed and its position. The same inputs reproduce the same year on reload.

Set `buildYear` to reveal one day at a time, add batches, or finish the year. The latest dot has a square outline, and its count and percentage appear below the plot. The number of revealed days is saved.

A single-group exercise can add the size slider with bounds, label, prediction prompt and explanation. Locking a prediction focuses the slider. The selected size and starting size use the same plot scales. Increasing the starting size unlocks Continue. The last size, prediction and check state are saved.

The plots label the model average and cutoff separately, and an expandable table gives exact counts for occupied bands. Live text reports the count and observed range for each group. The graphics update without motion.

![The sample explorer showing two simulated years](gallery.png)
