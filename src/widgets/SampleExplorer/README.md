# Sample explorer

Show one year per group on a common 0–100% scale. Each mark represents one simulated day. A ring marks a daily share strictly above the cutoff. Dots are packed in five-percentage-point bands, split at the cutoff, so a ring stays on the higher side even when the cutoff falls inside a band.

Config supplies one or two labeled groups with daily sample size `n`, number of `days`, and trial probability `p`. It also supplies a share-axis label and a common threshold. Each group uses a local seed derived from the step seed and its position. The same inputs reproduce the same year on reload.

A single-group exercise can add the size slider with bounds, label, prediction prompt and explanation. Locking a prediction reveals the initial group and moves keyboard focus to the slider. Increasing the group size at least once reveals the explanation and unlocks Continue. The last size, prediction and check state are saved with progress.

The plots use different shapes for results above the cutoff. A live text summary reports the count and observed range for each group. The prediction and slider use the shared keyboard controls and the graphics have no motion.

![The sample explorer showing two simulated years](gallery.png)
