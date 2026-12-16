# IconArrayBuilder

Mark a crowd in stages and keep the same people for the next step. The initial positions come from the step seed and stay consistent on reload.

- `n` and `labels` describe the crowd and its two marks.
- Each entry in `stages` has a `label`, an `attribute` to mark, and the exact `target` count.
- `within` limits a stage to people with or without a mark from an earlier stage. `fillAfter` offers **Fill the rest** once that many current dots were marked by hand.

Click or tap a dot, or drag to mark several. A stroke that starts on a marked dot erases marks. Each stage also has a labeled number field and **Set count** button. The text reports how many people are marked and whether the learner can continue. New stage headings receive keyboard focus, and the finished array is available for review as text and dots.

With `hints`, the status hides the target and reports only the current count and readiness. Offer the group, operation and worked calculation in that order. Fill becomes available after the last hint and the required manual marks.

![The builder after five positive tests are marked and Fill the rest becomes available](gallery.png)
