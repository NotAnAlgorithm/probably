# PrevalenceExplorer

Make a prediction, then vary how common the condition is in a crowd of 1,000. The result updates as the prevalence changes.

- `sensitivity` and `falsePositiveRate` are test probabilities between zero and one.
- `predictAt` is the denominator of the prevalence used for the prediction. For example, `5` means 1 in 5.

The slider moves through a logarithmic scale from 1 in 1,000 to 1 in 2, with fractional denominators between the endpoints. The slider announces the current prevalence as “1 in N.” The dots keep their identities while the marks and live text summary update. Continue becomes available after viewing the result at the predicted setting.

Buttons reach the endpoints, baseline, 1 in 20 and the exact prediction target. Counts represent whole people, so nearby settings can share a result.

![The live crowd at 1 in 5, showing 180 out of 252 positive tests](gallery.png)
