# RevealCompare

Compare an earlier prediction with the answer, then continue.

- `predictionFrom` identifies an earlier prediction. In `numeric` mode, set `min`, `max`, `actual`, `unit`, and range-based `feedback`.
- In `choice` mode, provide labelled `options`, the correct option ID as `actual`, and option-based `feedback`.

- In `test-crowd` mode, `crowdFrom` points to the completed builder and `labels` describes its marks. Grouping keeps the same people and positions from the builder before moving positive results to the top.

Both values are always available as text. The ring marks the learner’s guess and the square marks the answer. The markers move once when introduced and appear immediately with reduced motion.

![The guess and answer marked on a comparison scale](gallery.png)
