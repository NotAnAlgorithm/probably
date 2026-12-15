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

To reproduce the reveal, run `npm run build` and `npm run preview`, open `/probably/#/learn/positive-test`, and set the viewport and theme shown above. Enter a 90% estimate, build the three groups with 10, 9 and 89 marks, and select **Group positive results**. The screenshots above capture the design review before the revisions below. The real-device and screen-reader checks are tracked in M8.

## First reactions

The first round of feedback identified the lesson flow as a strength. Learners needed more context before guessing, a clearer view of the starting prevalence, and time to read the answer feedback before continuing. The estimate and crowd result were hard to read when their markers sat off the number line. The copy and repeated panels made parts of the lesson feel generic.

We named the fictional condition Luma and introduced the routine screening before the guess. The lesson now keeps the prevalence visible through the worked example, centers both markers on the scale, and waits for a click after scored feedback. The three numbered practice questions advance one at a time. The recap connects the Luma result to the same counting question in a spam filter. The guess and practice questions sit in the reading column, and the header has an icon for switching themes.

For the remaining lessons, establish the question before the first interaction, put counts beside the visual that produced them, and reserve a separate surface for activities that benefit from one.
