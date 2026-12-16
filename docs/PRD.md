# PRD: Probability Lessons Pilot

Dec 2, 2026 · @NotAnAlgorithm

Build spec for a free, static pilot of five interactive lessons on chance, conditional probability and base rates, built solo with a coding agent and hosted on GitHub Pages. Companion to the research and build plan; this document is written to be exported as Markdown and kept in the repo as `docs/PRD.md`.

## 1. Overview

The pilot is a static website with five short lessons that teach probability by having the learner predict, build, and then confront the gap between intuition and reality. Its job is to prove the lesson format feels right and to give people a link they can try.

**Goals**

- Ship five complete lessons (about 8 to 15 minutes each) that share one lesson engine and a reusable widget library.
- Show enough variety in interactive widgets to judge how the whole product will look and feel.
- Establish a visual identity that is clean, calm and specific to the subject.
- Leave a codebase that is modular and documented enough to grow into the MVP without a rewrite.

**Non-goals for the pilot**

- Accounts, a backend, analytics or any data leaving the browser.
- AI feedback, spaced repetition, or more than five lessons.
- A lesson-authoring skill for the coding agent (revisit once the lesson format is stable).

**Audience.** Adults who took statistics once and kept little of it: analysts, product managers, clinicians, journalists, grad students. Assume comfort with fractions and percentages, nothing more. Sessions happen on laptops and phones.

**Pedagogy in one paragraph.** Each lesson targets one or two named misconceptions and runs the loop: *commit* (predict and rate confidence) → *build or simulate* → *reconcile* (see where the prediction missed and why) → *explain* (choose why the intuition failed) → *transfer* (same structure, new context). Probabilities are introduced as natural frequencies ("out of 1,000 people") and learners construct the representation themselves. Full rationale and sources are in the research and build plan.

**How we judge the pilot**

- 5 to 10 target learners try it, ideally thinking aloud on a call.
- They commit honestly to predictions rather than skipping or guessing.
- The reconcile step produces visible surprise and the learner can say why.
- Quick-check answers improve from before to after.
- People share the link without being asked.

## 2. Lessons

Five lessons form one short course, "Thinking in chances". Each targets named misconceptions (ids refer to the registry in section 3) and uses a different mix of widgets (section 4). All numbers below are checked; keep them unless a lesson is redesigned.

| # | Slug | Title | Module | Misconceptions | Main widgets |
| --- | --- | --- | --- | --- | --- |
| 1 | `streaks` | Streaks happen | Chance and variability | `streaks-are-rare`, `gamblers-fallacy` | SequenceBuilder, SimulationHistogram, SpotTheFake |
| 2 | `small-samples` | Small samples swing more | Chance and variability | `sample-size-ignored` | ChoiceQuestion, SampleExplorer |
| 3 | `out-of-whom` | Out of whom? | Conditional probability | `grand-total-denominator`, `inverse-conditional` | TwoWayTable, IconArray (regroup), StatementSet |
| 4 | `positive-test` | The positive test | Base rates and Bayes | `base-rate-neglect`, `inverse-conditional` | IconArrayBuilder, FrequencyTree, PrevalenceExplorer |
| 5 | `checkpoint` | Checkpoint | All | All of the above | ChoiceQuestion, StatementSet, CalibrationSummary |

Every lesson opens with a one-sentence hook, ends with a three-line recap, and uses the step types defined in section 3. Step lists below are the content spec; wording can be polished in the lesson files.

### Lesson 1: Streaks happen

**Objective:** recognize that real random sequences contain long streaks, and that past outcomes don't change the next independent outcome.

1. **Commit (SequenceBuilder).** "Pretend to flip a coin 30 times. Tap heads or tails to write the sequence you think a real coin would give."
2. **Commit (PredictSlider + confidence).** "In 30 real flips, how likely is a streak of 4 or more of the same side?"
3. **Simulate (SimulationHistogram).** Show the learner's longest streak. Run 1,000 seeded sequences of 30 flips and plot the longest streak in each, with the learner's marked.
4. **Reconcile.** A streak of 4 or more appears in about 90% of real sequences, 5 or more in about 63%. Most people write sequences that switch sides too often.
5. **Spot the fake (SpotTheFake, 3 rounds).** Two 30-flip sequences each round; one is real, one human-made. Feedback points at the alternation and the missing streaks.
6. **Explain (ChoiceQuestion).** Why real sequences have streaks; one distractor is tagged `gamblers-fallacy` ("the coin evens things out").
7. **Transfer (ChoiceQuestion, 2 items).** A roulette wheel after 5 reds in a row; a product whose daily sales rose 5 days running.
8. **Recap.**

### Lesson 2: Small samples swing more

**Objective:** expect results from small groups to vary more, and be wary of extremes that come from small samples.

1. **Commit (ChoiceQuestion + confidence).** A small hospital has about 10 births a day, a large one about 100. Over a year, which records more days when more than 60% of babies are boys: small, large, or about the same?
2. **Simulate (SampleExplorer).** Simulate 365 days for each hospital (p = 0.5) as two dot plots of daily share of boys, days above 60% highlighted.
3. **Reconcile.** Expected: about 63 days for the small hospital, about 6 for the large one (probabilities rounded to 0.172 and 0.018).
4. **Explore (SampleExplorer with slider + PredictChoice).** Before moving the births-per-day slider (5 to 500), predict whether the spread gets narrower, stays the same, or gets wider.
5. **Explain (ChoiceQuestion).**
6. **Transfer (ChoiceQuestion, 3 items).** Counties with the highest *and* lowest cancer rates are mostly small; a restaurant with 3 reviews averaging 5.0 vs one with 400 averaging 4.7; the top-scoring schools are disproportionately small.
7. **Recap.**

### Lesson 3: Out of whom?

**Objective:** find the right group (denominator) for a probability, and stop treating P(A given B) as P(B given A).

Data: 1,000 patients with a cough. 200 have flu (160 with fever, 40 without). 800 don't (120 with fever, 680 without). Fever total 280.

1. **Commit (ChoiceQuestion + confidence).** Is the share of flu patients who have a fever the same as the share of fever patients who have flu? Same, higher, or lower.
2. **Build (TwoWayTable, 3 questions).** For each question the learner first selects the group it is "out of", then the cell; the fraction builds live. Flu patients with fever: 160/200 = 80%. Fever patients with flu: 160/280 ≈ 57%. Patients with both: 160/1,000 = 16%.
3. **Reconcile.** Compare with the prediction; feedback keyed to `grand-total-denominator` and `inverse-conditional`.
4. **See it (IconArray, regroup).** The same 1,000 dots grouped by flu, then regrouped by fever with one animated transition, so the change of denominator is visible.
5. **Judge (StatementSet, 4 statements).** "80% of fever patients have flu" (invalid); "Most fever patients have flu" (valid, 57%); "16% of patients have both" (valid); "A fever means you probably don't have flu" (invalid). Credit only for all four.
6. **Transfer (ChoiceQuestion, 2 items).** "Most car accidents happen within 5 miles of home": is driving near home riskier? "Most spam mentions 'free'" vs "most emails mentioning 'free' are spam".
7. **Recap,** with a bridge to lesson 4: a test result is a fever-like clue.

### Lesson 4: The positive test (flagship)

**Objective:** combine a base rate with test accuracy by thinking in counts, and predict how the answer moves when the base rate changes.

Scenario: 1 in 100 people have a condition. The test catches 90% of them and wrongly flags 9% of healthy people. Out of 1,000: 10 sick (9 test positive), 990 healthy (89 test positive), 98 positives, so a positive means about a 9% chance.

1. **Commit (PredictSlider + confidence).** "Your friend tests positive. How likely is she to have it?"
2. **Build (IconArrayBuilder, 3 stages).** Paint the 10 who have it; mark the 9 of them who test positive; mark positives among the 990 healthy. After the learner places 5 by hand, offer "Fill the rest" to reach 89.
3. **Reconcile.** Count positives: 98, of whom 9 are sick. Show the learner's guess on the same bar. A guess near 90% triggers `base-rate-neglect` feedback ("you answered how accurate the test is, not how likely she is to be sick").
4. **Summarize (FrequencyTree).** The learner fills the four counts (10, 990, 9, 89); the tree then shows 9 out of 9 + 89.
5. **Explain (ChoiceQuestion).** Four near-miss explanations.
6. **Explore (PrevalenceExplorer).** First predict the answer when 1 in 5 people have the condition, then drag the slider (1 in 1,000 to 1 in 2) to check. At 1 in 5: 180 true positives, 72 false, about 71%.
7. **Transfer (ChoiceQuestion, 3 items, each with a mini icon array after answering).** Workplace drug test: 2% use, 95% caught, 5% false alarms gives about 28% (19 of 68). Spam filter. A headline about a cancer blood test: 0.5% have it, 80% caught, 1% false alarms gives about 29% (4 of 14).
8. **Recap.**

### Lesson 5: Checkpoint

**Objective:** retrieve and apply all four lessons in mixed order, and see how well confidence matches accuracy.

1. **Mixed practice (8 items).** Two per earlier lesson, new contexts, shuffled; every answer carries a confidence rating (guessing 50%, leaning 70%, fairly sure 90%, certain 99%).
2. **Calibration (CalibrationSummary).** Stated confidence vs actual accuracy per level.
3. **Before and after.** Five of the eight items are parallel versions of the course quick check (section 3); show the learner which misconceptions moved.
4. **What to revisit.** Links back to the lesson step behind any missed item.

**Quick-check blueprint.** One item per misconception, pre and post versions with different context and numbers: `gamblers-fallacy`, `sample-size-ignored`, `grand-total-denominator`, `inverse-conditional`, `base-rate-neglect`. The pre version is offered, skippably, on the course page before lesson 1.

## 3. Lesson engine and content model

Lessons are typed data; one engine renders any lesson; widgets receive config and report results. Adding a lesson should never require touching the engine.

**Content model** (sketch; the agent refines names but keeps the shape):

```ts
// src/content/misconceptions.ts
export type MisconceptionId =
  | 'streaks-are-rare' | 'gamblers-fallacy' | 'sample-size-ignored'
  | 'grand-total-denominator' | 'inverse-conditional' | 'base-rate-neglect';

export interface Misconception {
  id: MisconceptionId;
  name: string;        // "Base-rate neglect"
  belief: string;      // the wrong idea, in the learner's words
  correction: string;  // 1-2 plain sentences on why it fails
  lesson: LessonSlug;  // where it is taught
}

// src/engine/types.ts
export type Confidence = 0.5 | 0.7 | 0.9 | 0.99;
export type Phase = 'commit' | 'build' | 'simulate' | 'reconcile'
  | 'explain' | 'explore' | 'transfer' | 'recap';

export interface Lesson {
  slug: LessonSlug;
  title: string;
  hook: string;              // one sentence
  minutes: number;
  misconceptions: MisconceptionId[];
  seed: number;              // base seed for simulations
  steps: Step[];
  recap: [string, string, string];
}

interface StepBase { id: string; phase: Phase; prompt?: string }

export type Step =
  | (StepBase & { kind: 'prose'; body: string })
  | (StepBase & { kind: 'widget'; widget: WidgetConfig });

// One entry per widget in section 4, e.g.
export type WidgetConfig =
  | { type: 'predict-slider'; config: PredictSliderConfig }
  | { type: 'choice'; config: ChoiceConfig }
  | { type: 'icon-array-builder'; config: IconArrayBuilderConfig };
  // ...

export interface WidgetResult {
  complete: boolean;
  correct?: boolean;
  value: unknown;                         // serializable, widget-specific
  confidence?: Confidence;
  misconceptionsShown?: MisconceptionId[];
}

// Declarative feedback: no functions in content
export type FeedbackRule =
  | { range: [number, number]; misconception?: MisconceptionId; message: string }
  | { option: string; misconception?: MisconceptionId; message: string };
```

**Widget contract.** Every widget is a controlled React component with the same props: `config`, `value`, `onChange`, `onComplete(result)`, `context` (read-only results of earlier steps, the seed, reduced-motion flag), and `locked`. Widgets never import lesson files, never read storage, and never compute probabilities themselves; they call `src/lib/prob`.

**Cross-step references.** A step can read an earlier step's result through `context.results[stepId]`, declared in config (for example `predictionFrom: 'guess'` on a reveal). Validation fails if the reference points forward or to a missing step.

**Gating and flow**

- A lesson is one scrolling page. Step n+1 appears only when step n reports `complete`; prose steps complete on "Continue".
- Commit steps lock when the next step begins, so a prediction can't be edited after the reveal. The locked answer stays visible.
- After completion, the learner can scroll back and review but not re-answer; "Start over" resets the lesson.
- A slim progress indicator shows the loop phases (commit, build, reconcile, explain, transfer) because they are a real sequence.

**Progress.** Results are saved in `localStorage` under a versioned key (`pl:v1:<slug>`) so a reload resumes where the learner left off. Nothing is sent anywhere. Storage access is wrapped so private browsing still works.

**Randomness.** All simulations use a seeded generator (mulberry32 or similar) seeded from lesson seed + step id, so the same lesson replays identically; "Run again" advances the seed.

**Feedback copy rules.** Name the misconception in plain words, say why the intuition fails, at most two sentences, never just "Wrong". A confident wrong answer gets the same content with a slightly more emphatic opening ("This one surprises most people.").

**Validation.** zod schemas mirror the types. One Vitest suite loads every lesson and checks: schema valid, step ids unique, misconception ids exist, every wrong choice has a misconception or explanation, references point backward, recap has three lines. The build fails if any lesson fails.

## 4. Widget catalog

Fifteen widgets plus a few UI primitives cover all five lessons. Each lives in its own folder, follows the widget contract in section 3, and appears in a dev-only widget gallery with sample configs.

**Answering widgets**

| Widget | Job and behavior | Key config | Done when |
| --- | --- | --- | --- |
| PredictSlider | Numeric estimate with a required confidence rating; "Lock in my guess" commits | `min`, `max`, `step`, `unit`, `label` | Arrow keys move 1, Shift+arrow 10; value shown as a number; can't lock without confidence |
| ChoiceQuestion | Single choice, optional confidence; reveals correct answer and the chosen option's feedback | `options[]` each with `correct`, `misconception?`, `feedback` | Feedback names the misconception for tagged distractors; works with keyboard and screen reader |
| StatementSet | Mark each statement valid or not; credit only when all are right; per-statement explanations after checking | `statements[]` with `valid`, `explanation` | Shows which ones were wrong without revealing before "Check" |
| RevealCompare | Puts the learner's earlier prediction and the true value on one scale, then shows range-based feedback | `predictionFrom`, `actual`, `unit`, `feedback: FeedbackRule[]` | Prediction marker and truth animate into place once; reduced motion shows them instantly |
| QuickCheck | Presents a set of ChoiceQuestions without feedback (pre) or with comparison to the pre answers (post) | `items[]`, `mode: 'pre' or 'post'` | Pre answers persist; post view lists misconceptions that moved |

**Building and simulating widgets**

| Widget | Job and behavior | Key config | Done when |
| --- | --- | --- | --- |
| SequenceBuilder | Tap heads or tails to write a sequence of fixed length; undo; then reports the longest streak | `length` | Large tap targets; keys H and T work; streak shown after completion |
| SimulationHistogram | Runs K seeded simulations through a `lib/prob` function, draws the aggregated histogram, marks a reference value and the share at or above a threshold; "Run again" | `simulation` id, `runs`, `params`, `markFrom?`, `threshold` | 1,000 runs render in under 200 ms on a mid-range phone |
| SpotTheFake | Two sequences side by side, pick the real one, several rounds; fakes come from content, reals are generated | `rounds[]` with authored fake sequence | Explains after each round what gave the fake away |
| SampleExplorer | Dot plots of daily sample proportions for one or two group sizes over D days, threshold highlighted, count of days above it; optional size slider gated behind a prediction | `groups[]` with `n`, `days`, `p`, `threshold`, `slider?` | Counts match `lib/prob` simulation for the seed; slider updates without jank |
| TwoWayTable | 2x2 table with totals; for each question, select the "out of" group first, then the cell; fraction and percent build live | `rows`, `cols`, `counts`, `questions[]` | Wrong denominator choice triggers `grand-total-denominator` or `inverse-conditional` feedback |
| IconArray | Display of N people as dots, colored and shaped by attributes; layouts: grid, grouped by an attribute; one animated regroup | `n`, `attributes`, `groupBy`, `highlight?` | Dots keep identity across regroup; a text summary is always available |
| IconArrayBuilder | Interactive icon array in stages with target counts; paint by click, drag or tap; keyboard alternative by typing a count; "Fill the rest" after a few by hand | `n`, `stages[]` with `attribute`, `target`, `within?` | Can't advance a stage until the count is exactly right; works with mouse, touch and keyboard |
| FrequencyTree | Total, two branches, four leaves; learner types counts into nodes, checked against expected values; then highlights the final ratio | `labels`, `expected` counts | Clear inline error on a wrong node; final ratio shown as "9 out of 98" and as a percent |
| PrevalenceExplorer | Base-rate slider (log scale, 1 in 1,000 to 1 in 2) driving a live 1,000-dot array and the chance a positive is real; gated behind a prediction | `sensitivity`, `falsePositiveRate`, `predictAt` | Numbers come from `lib/prob/bayes`; array updates smoothly while dragging |
| CalibrationSummary | Stated confidence vs actual accuracy for each confidence level, with a one-sentence reading and a small-sample caveat | `resultsFrom[]` | Readable as text alone; chart is a simple dot-and-line, not a gauge |

**UI primitives** (in `src/ui`): Button, Slider, SegmentedControl, ConfidencePicker (four levels: guessing 50%, leaning 70%, fairly sure 90%, certain 99%), FeedbackCallout, StepFrame, PhaseProgress. Widgets compose these; they don't restyle them.

## 5. Design system

The visual identity is the crowd: people drawn as dots, recurring in every lesson, sorted and regrouped by the learner. Everything else stays quiet so the dots and the numbers carry the page.

**Principles**

1. **Color is data.** Each color means one thing everywhere: who has the condition, who tests positive, who is neutral. Never decorative.
2. **Numbers are the headline.** Key results appear as large figures written as counts first ("9 out of 98"), percent second.
3. **One moment of motion per lesson.** The crowd regrouping or revealing is the orchestrated moment; everything else responds instantly to the learner's action.
4. **Text reads like a good explainer, not an app.** A single left-aligned reading column, generous spacing, no cards or chrome around prose.
5. **Accessible by default.** Color is always paired with shape; every visual has a text summary.

**Tokens** (starting values; tune by eye, keep names stable):

```css
:root {
  /* surfaces and text */
  --paper: #F6F7F5;       /* cool off-white page, not cream */
  --stage: #ECEFF0;       /* panel behind interactive widgets */
  --ink: #1B2B4B;         /* deep pen-blue for text and controls */
  --ink-muted: #5A6475;   /* secondary text */
  --rule: #D8DDE3;        /* grid lines, input borders */

  /* data colors (Okabe-Ito, color-blind safe) */
  --dot: #C3CAD3;         /* a person, nothing marked */
  --has: #D55E00;         /* has the condition / the event: filled dot */
  --positive: #0072B2;    /* tests positive / selected: ring */
  --correct: #007A5A;     /* confirmation text and checks */
  --focus: #0072B2;

  /* type */
  --font: 'Atkinson Hyperlegible Next', 'Public Sans', system-ui, sans-serif;
  --text-sm: 0.875rem;  --text-base: 1.125rem;  --text-md: 1.375rem;
  --text-lg: 1.75rem;   --text-xl: 2.25rem;     --text-figure: 2.75rem;
  --leading-body: 1.55; --measure: 64ch;

  /* space and shape */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 24px; --space-6: 32px; --space-7: 48px; --space-8: 64px;
  --radius-control: 6px;  /* buttons, inputs; panels use 4px or none */
}

@media (prefers-color-scheme: dark) {
  :root {
    --paper: #12161C; --stage: #1A1F27; --ink: #E6E9EE; --ink-muted: #A3ACB9;
    --rule: #2E3541; --dot: #4A5361; --has: #F0793A; --positive: #56B4E9;
    --correct: #3FBF9B; --focus: #56B4E9;
  }
}
```

**Typography.** One family: Atkinson Hyperlegible Next, chosen because it was designed for legibility, which suits a learning tool for a broad audience. Body 18px at 1.55 line height, measure about 64 characters. Headings in bold, sentence case. Result figures at `--text-figure` with tabular numerals; confirm the font supports them, otherwise use Public Sans for figures only.

**Layout**

```text
Lesson page (desktop)
+--------------------------------------------------------------+
| Lesson title                       commit build ... transfer  |  <- slim sticky bar
+--------------------------------------------------------------+
|   Hook sentence, left-aligned, 64ch column                    |
|                                                               |
|   Step prompt                                                 |
|   +-------------------------------------------------+         |
|   |  widget stage (up to 880px, tinted, no shadow)  |         |
|   +-------------------------------------------------+         |
|   Feedback text, in the reading column                        |
|                                                               |
|   (next step appears here once this one is done)              |
+--------------------------------------------------------------+
Mobile: one column, 20px gutters, widget stage full width.
```

The landing page opens with the live question from lesson 4 (slider, lock, then the crowd reveals the answer), followed by the five lessons as a numbered list, one paragraph on what the project is, and a footer with license and attributions.

**Motion.** The crowd's regroup or reveal: 600 to 800 ms, ease-in-out, a slight stagger. Responses to input: 120 to 180 ms. No scroll-triggered entrances, no hover animations on every element. With `prefers-reduced-motion`, swap movement for a short crossfade.

**Copy voice.** Plain, second person, sentence case, short sentences. Buttons say exactly what happens ("Lock in my guess", "Run 1,000 sequences", "Check my answers"). No exclamation marks, no hype, no apologies in errors; errors say what to do.

**Avoid** (these read as generated or generic):

- Cream background with a high-contrast serif and terracotta accent; near-black with an acid accent; newspaper hairline layouts.
- Content chopped into identical rounded cards with soft grey shadows; gradient washes; glassmorphism.
- All-caps eyebrow labels, middle-dot meta strings, arrows appended to button text, monospace for small data labels.
- Emoji, sparkle icons, mascots, confetti, badges and streak counters.
- Red and green as the only signal of right and wrong.

## 6. Architecture

A client-only React app built by Vite into static files and deployed to GitHub Pages by a GitHub Actions workflow. No server, no external requests at runtime.

| Concern | Choice | Notes |
| --- | --- | --- |
| Language and build | TypeScript (strict), Vite | Fast dev server; static output |
| UI | React 18+ | Function components and hooks only |
| Styling | CSS Modules plus global tokens in `src/design/tokens.css` | No utility framework; keeps the identity deliberate and the markup readable |
| Charts and dots | Hand-written SVG; `d3-scale` and `d3-array` only | No chart library; full control of the look |
| Routing | React Router with a hash router | Avoids 404s on GitHub Pages deep links |
| State | Lesson state in a reducer inside `LessonPlayer`; no global store | Persisted through a small storage module |
| Validation | zod schemas for lessons and widget configs | Run in tests and at dev startup |
| Fonts | Self-hosted via `@fontsource` packages | No third-party font requests |
| Tests | Vitest and React Testing Library; Playwright smoke tests later | See section 7 |
| Quality | ESLint, Prettier, `tsc --noEmit` in CI | CI must pass before deploy |

**Repository layout**

```text
/
├─ AGENTS.md              # rules for the coding agent (section 7)
├─ README.md              # what this is, how to run, how to add a lesson
├─ LICENSE                # MIT (code)
├─ LICENSE-CONTENT        # CC BY-SA 4.0 (lesson text)
├─ ATTRIBUTION.md         # every adapted source
├─ docs/
│  ├─ PRD.md              # this document (source of truth)
│  ├─ RESEARCH.md         # research and build plan (background; PRD wins)
│  ├─ CONTENT_GUIDE.md    # how to write a lesson (grows into the future skill)
│  └─ decisions/          # short ADRs: 0001-hash-router.md, ...
├─ src/
│  ├─ app/                # routes, layout, Home, CoursePage, NotFound
│  ├─ engine/             # types.ts, schema.ts, LessonPlayer, StepRenderer,
│  │                      # useLessonState.ts, storage.ts, widgetRegistry.ts
│  ├─ widgets/
│  │  └─ IconArrayBuilder/
│  │     ├─ IconArrayBuilder.tsx
│  │     ├─ IconArrayBuilder.module.css
│  │     ├─ logic.ts           # pure state logic, no React
│  │     ├─ logic.test.ts
│  │     ├─ schema.ts          # zod config schema
│  │     ├─ demo.ts            # sample configs for the gallery
│  │     ├─ README.md          # job, config, accessibility notes
│  │     └─ index.ts
│  ├─ ui/                 # Button, Slider, ConfidencePicker, FeedbackCallout, ...
│  ├─ lib/prob/           # rng, coin, binomial, samples, conditional, bayes,
│  │                      # calibration (+ tests)
│  ├─ content/            # course.ts, misconceptions.ts, quickcheck.ts,
│  │                      # lessons/<slug>.ts
│  ├─ design/             # tokens.css, base.css, fonts.ts
│  └─ dev/                # WidgetGallery (dev builds only)
└─ .github/workflows/deploy.yml
```

**Routes:** `#/` landing, `#/check` quick check, `#/learn/:slug` lesson, `#/dev/widgets` gallery (excluded from production builds).

**Widget registry.** `widgetRegistry.ts` maps each `type` to its component and zod schema. Adding a widget means adding a folder and one registry line; the engine is untouched.

**Probability library (`src/lib/prob`).** Pure, deterministic functions; the only place math happens.

| Module | Functions | Must reproduce |
| --- | --- | --- |
| `rng` | `createRng(seed)`, `deriveSeed(base, key)` | Same seed gives the same sequence |
| `coin` | `flips`, `longestRun`, `simulateLongestRuns` | P(longest run ≥ 4 in 30 flips) ≈ 0.900; ≥ 5 ≈ 0.625 (exact, by recursion) |
| `binomial` | `pmf`, `tailAtLeast`, `sample` | P(X ≥ 7 of 10) ≈ 0.1719; P(X ≥ 61 of 100) ≈ 0.0176 |
| `samples` | `simulateDailyShares(n, days, p, seed)` | Mean days above 60% ≈ 63 (n = 10) and ≈ 6 (n = 100) over 365 days |
| `conditional` | `fromTable(counts)` | 160/200, 160/280, 160/1,000 for the lesson 3 table |
| `bayes` | `naturalFrequencies({ population, prevalence, sensitivity, falsePositiveRate })` | 9 and 89 of 1,000 (lesson 4); 180 and 72 at 1 in 5; 19 of 68; 4 of 14 |
| `calibration` | `bucketByConfidence(results)` | Correct counts per level |

Rounding rule for `bayes`: round the number with the condition, use the remainder for the other group, then round the positive count within each group. Compute the displayed share from the rounded positive counts, so the picture and the percent always agree.

**Deployment.** Vite `base` set to the repository name. `deploy.yml` runs install, lint, type-check, tests and build on every push to `main`, then publishes with the official Pages actions (`upload-pages-artifact`, `deploy-pages`). A failed check blocks the deploy.

## 7. Engineering conventions

Optimize for a solo developer and a coding agent reading the code cold: small modules, one job each, obvious names, and a README wherever a folder has a non-obvious job.

**Modularity**

- Content, engine, widgets, UI primitives and math are separate layers; imports only flow downward (content → engine → widgets → ui and lib). Widgets never import each other.
- Widget logic that can be pure lives in `logic.ts` and is tested without React.
- No magic strings: step types, phases and misconception ids are typed unions.
- Prefer deleting and rewriting a small module over adding flags to it.

**Testing**

- `lib/prob`: every function tested, including the checked numbers in section 6.
- Widget `logic.ts`: state transitions and completion rules.
- Content: the lesson validation suite (section 3).
- One render test per widget using its demo config.
- Later: a Playwright smoke test that completes each lesson end to end.

**Accessibility (requirements, not extras)**

- WCAG 2.2 AA contrast; visible focus ring on every control; targets at least 44 by 44 px.
- Every widget fully usable by keyboard; drag interactions always have a non-drag alternative.
- Every visualization has a live text summary ("98 people tested positive; 9 of them have the condition").
- Color never carries meaning alone: has the condition is a filled dot, tests positive is a ring.
- Respect `prefers-reduced-motion` and `prefers-color-scheme`.

**Performance.** Pages interactive in under 2 seconds on a mid-range phone; 1,000 SVG dots animate at 60 fps; simulations aggregate before rendering (never draw 1,000 sequences, draw their histogram). Keep the production bundle small enough to notice if it grows; check it at each milestone.

**Documentation**

- `README.md`: run, test, build, deploy, add a lesson.
- One README per widget: job, config fields, accessibility behavior, a screenshot from the gallery.
- `docs/CONTENT_GUIDE.md`: lesson structure, voice, feedback rules, checklist. This becomes the lesson-authoring skill later.
- `docs/decisions/`: one short ADR per non-obvious choice (context, decision, consequences).

**Licensing.** Code MIT, lesson content CC BY-SA 4.0, attributions in `ATTRIBUTION.md`. Write original code; adapt only openly licensed material (see the plan's reuse table) and record it.

**Working with the coding agent.** Keep an `AGENTS.md` at the root so every session starts with the same rules:

```markdown
# AGENTS.md
- Read docs/PRD.md before starting a milestone; work one milestone at a time.
- docs/RESEARCH.md explains why; if it conflicts with docs/PRD.md, the PRD wins.
- Before coding, state the plan in 3-6 bullets; after coding, list what changed.
- Lessons are data in src/content; never hard-code lesson content in components.
- All probability math goes in src/lib/prob with tests. Widgets call it.
- New widget = new folder with component, logic, schema, demo, README, test;
  register it in src/engine/widgetRegistry.ts.
- Follow docs/PRD.md section 5 for design: tokens only, no new colors, no
  shadows, gradients, emoji or all-caps labels.
- Keyboard, screen-reader summary and reduced motion are part of "done".
- Run lint, type-check and tests before declaring a task complete.
- Small commits with clear messages; one concern per commit.
- If the PRD is ambiguous, ask rather than guess; record decisions in docs/decisions.
```

## 8. Build plan

Nine milestones, each ending in something deployed and usable. The flagship lesson comes first because it exercises the engine, the hardest widget and the visual identity, and it is the best thing to share early. Tick items off here as you go.

### M0. Foundation

- [x] Vite + React + TypeScript (strict) scaffold, ESLint, Prettier, Vitest
- [x] `tokens.css`, `base.css`, self-hosted font, light and dark themes
- [x] Layout shell, hash router, placeholder landing page
- [x] `deploy.yml` builds, tests and publishes to GitHub Pages
- [x] `AGENTS.md`, `README.md`, `LICENSE`, `LICENSE-CONTENT`, `ATTRIBUTION.md`, `docs/PRD.md`

Done when: the placeholder page is live at the Pages URL and CI is green.

### M1. Probability library

- [x] `rng`, `coin`, `binomial`, `samples`, `conditional`, `bayes`, `calibration` with tests
- [x] Tests reproduce every number in the section 6 table

Done when: tests pass and each module has a doc comment explaining what it computes.

### M2. Lesson engine and core widgets

- [x] Types, zod schemas, widget registry, `LessonPlayer`, `StepRenderer`, gating, locking, storage
- [x] UI primitives and `PhaseProgress`
- [x] Widgets: ChoiceQuestion, PredictSlider, RevealCompare, StatementSet
- [x] Widget gallery at `#/dev/widgets`
- [x] Lesson validation suite
- [x] A throwaway three-step sample lesson with PredictSlider, RevealCompare, and ChoiceQuestion. StatementSet is exercised in the gallery

Done when: the sample lesson can be completed, reloaded mid-way and resumed, by mouse and by keyboard.

### M3. Lesson 4: The positive test

- [x] Widgets: IconArray, IconArrayBuilder, FrequencyTree, PrevalenceExplorer
- [x] Full lesson content and misconception entries
- [x] Design review: screenshots on desktop and phone, light and dark, checked against section 5. [Review notes and screenshots](reviews/m3-positive-test.md)
- [x] Share for first reactions (target of 2 or 3 people). [Feedback and revisions](reviews/m3-positive-test.md#first-reactions)

Done when: the lesson runs end to end on desktop and phone and the crowd reveal is the one memorable moment.

### M4. Lesson 2: Small samples swing more

- [x] Widget: SampleExplorer, including the prediction gate on its slider
- [x] Full lesson content

### M5. Lesson 3: Out of whom?

- [x] Widget: TwoWayTable; IconArray regroup mode
- [x] Full lesson content

### M6. Lesson 1: Streaks happen

- [x] Widgets: SequenceBuilder, SimulationHistogram, SpotTheFake
- [x] Authored fake sequences that alternate too often and lack long streaks
- [x] Full lesson content

### M7. Checkpoint and course shell

- [x] Widgets: QuickCheck, CalibrationSummary
- [x] Quick check (pre) and checkpoint lesson with the parallel post items
- [x] Landing page with the live question, lesson list and about paragraph; 404 page

Done when: someone new can land, take the quick check, complete all five lessons and see their before-and-after.

### M8. Polish and pilot test

For M8, [decision 0006](decisions/0006-pilot-learning.md) supersedes the original homepage reveal, lesson titles, prescribed counts and confidence requirements. Preserve the five lessons and their objectives. Verify continuity, independent transfer and baseline timing before interpreting results.

- [x] Automated axe checks and full keyboard journeys at desktop and phone widths
- [ ] Screen-reader spot check with assistive technology
- [ ] Phone pass on a real device; performance check against section 7
- [x] Copy edit of all lessons against the [content guide](CONTENT_GUIDE.md)
- [x] Playwright smoke test per lesson
- [ ] 5 to 10 [pilot sessions](pilot-protocol.md) with [findings](pilot-findings.md)

Done when: findings are written up and the MVP scope can be revised from them.

## 9. Later and open questions

**Deliberately deferred to the MVP or beyond:** spaced review and a learner model; analytics and A/B tests; AI feedback on written explanations; accounts and a backend; modules 4 to 8 (distributions, sampling distributions, p-values, confidence intervals, study design); a lesson-authoring skill for the coding agent, built from `docs/CONTENT_GUIDE.md` once the lesson format has survived the pilot.

**Open questions**

- [ ] Project name and domain (the repo can start under a working name).
- [x] Confirm Atkinson Hyperlegible Next has tabular figures; otherwise pick the figure font.
- [ ] Exact wording of the quick-check items and the checkpoint's eight items (draft during M7, review before the pilot sessions).
- [ ] Whether lesson 1's SpotTheFake fakes should be authored by hand or generated by a "human-like" model with too many alternations.
- [ ] Where pilot testers come from, given the launch segment is still open.
