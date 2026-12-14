# ChoiceQuestion

Choose one option and submit it. When required, the learner also rates their confidence.

- `label` names the question. Each entry in `options` has an ID, a label, and a correctness flag. An incorrect option needs an explanation or a misconception ID.
- `requireConfidence` adds the confidence picker.
- `feedbackMode` is immediate by default. Commit steps defer correctness to reconcile automatically. Use `deferred` when the standalone widget also needs to withhold feedback.

- `answerCrowd` can show a small array of positive results and the matching subset after immediate feedback.

The options and confidence levels are native radio groups. The locked answer stays readable after submission.

![A single-choice question with a confidence picker](gallery.png)
