# PredictSlider

Capture a numeric prediction and confidence before showing a result.

- `min`, `max`, and `step` define the slider range. The range must contain a whole number of steps.
- `label` names the slider and `unit` labels the displayed value.
- `description` adds the information needed to make the estimate.
- `confidenceHint` can explain how the lesson uses the confidence rating.

The native range input supports arrow keys. Hold Shift to move ten steps. The displayed value is also available to screen readers, and the learner selects confidence through a labeled radio group.

The initial thumb position is uncommitted. Moving it or choosing the explicit minimum records a prediction. Confidence is verbal for estimates and excluded from scored calibration.

![A prediction slider with confidence options](gallery.png)
