# M3 design review

Reviewed [The positive test](../PRD.md#lesson-4-the-positive-test-flagship) against [PRD section 5](../PRD.md#5-design-system) in Chromium 156 using the production build. Each screenshot shows the regrouped crowd for the starting example after a 90% estimate.

| Viewport | Light theme | Dark theme |
| --- | --- | --- |
| Desktop, 960 × 900 | [Reveal](m3-positive-test/desktop-light.png) | [Reveal](m3-positive-test/desktop-dark.png) |
| Phone emulation, 360 × 750 | [Reveal](m3-positive-test/phone-light.png) | [Reveal](m3-positive-test/phone-dark.png) |

## Findings

- **Reading order.** The lesson stays in one left-aligned column, with 20px phone gutters and the starting prevalence under the sticky progress bar. The builder, tree, feedback and recap fit the phone viewport without horizontal scrolling. The recap uses the page background and whitespace between its three points.
- **Crowd and comparison.** Filled circles mark Luma, rings mark positive tests, and squares mark unmarked people. Eligible squares have stronger contrast while the learner is painting. The regrouped view leads with 9 out of 98 and then gives 9.2%. The estimate and crowd result use an open circle and a filled square on a common scale.
- **Motion.** Crowd movement takes 700 ms with offsets of 0, 20 or 40 ms. Reduced motion places the dots immediately and fades in the regrouped crowd over 150 ms.
- **Feedback and controls.** The tree identifies invalid counts with a dashed border and text. Transfer feedback gives an explicit verdict and waits for the learner to advance. Buttons, inputs and option labels checked in the active lesson steps were at least 44 × 44 CSS pixels.

## Verification

Completed all nine steps and the recap in each viewport and theme combination. Used desktop mouse painting and erasing, a desktop keyboard-only run with numeric count entry, and phone touch input. On the phone, only eligible dots counted and **Fill the rest** appeared after five manual marks. Reloading restored the regrouped reveal and kept transfer feedback in place until **Next question**. Chromium exposed the regrouped counts in a live status region.

To reproduce the screenshots, run `npm run build` and `npm run preview`, open `/probably/#/learn/positive-test`, and set the viewport and theme shown above. Enter a 90% estimate, build the three groups with 10, 9 and 89 marks, and select **Group positive results**. The first-reaction sessions and the real-device and screen-reader checks are tracked separately in M3 and M8.
