# Interactive Probability & Statistical Reasoning: Research and Build Plan

Dec 2, 2026 · @NotAnAlgorithm

## Summary

Build a misconception-first, simulation-backed course for adults who need to reason about uncertainty and never got the intuition from school. Start with one flagship module on base rates and Bayesian reasoning ("what does a positive test actually mean?").

The opportunity is real. After a full intro statistics course, students in a large national study answered only 54% of conceptual items correctly, up from 45% before the course, and several misconceptions got more common, not less. Good interactive tools exist, but they are exploration sandboxes or classroom applets: none of them diagnoses what a learner believes, targets the specific wrong idea, and checks weeks later that it stayed fixed. The best free visual course, Seeing Theory, is now archived.

The core bet: every concept is taught as a loop of *commit a prediction, run the simulation, reconcile the surprise, explain it, apply it somewhere new*, with confidence ratings and spaced review throughout. This bet rests on strong evidence: training people to build natural-frequency representations teaches Bayesian reasoning in under two hours, with no decay after 15 weeks.

Next step: a free pilot of five short lessons across modules 1 to 3, hosted on GitHub Pages and specified in a separate PRD. After that, the MVP adds review, more modules and a pre/post/delayed test to prove learning before expanding into inference (p-values, confidence intervals) and study design.

## Pilot (current focus)

Before the MVP, build a free, static pilot on GitHub Pages: five short lessons across modules 1 to 3, each using different interactive widgets, so we can see how the loop, the widgets and the visual style work together. It exists to test whether the loop *feels* right and to give people something to try and share. The [PRD](https://claude.ai/artifact/1sLnJx3k3YMMYNcGeeFuHR) is the build spec.

**In the pilot:**

- Five lessons, each one pass through the loop without spaced review:
  1. Streaks happen (module 1): sequence builder, simulation histogram, spot the fake.
  2. Small samples swing more (module 1): predict-then-run, sample-size explorer.
  3. Out of whom? (module 2): two-way table where the learner picks the denominator.
  4. The positive test (module 3, flagship): icon-array builder, frequency tree, prevalence explorer.
  5. Checkpoint: mixed practice across lessons with confidence ratings and a calibration summary.
- Every widget built as an independent, reusable component, viewable on its own in a widget gallery.
- A short before-and-after quick check, shown back to the learner on screen; progress is kept in the browser only.
- A landing page whose first screen is a live question, not a sales pitch.

**Not in the pilot:** accounts, backend, analytics, AI feedback, spaced review, more modules. A lesson-authoring skill for the coding agent is shelved until the lesson format settles. Everything else stays in the MVP plan below.

**Stack:** Vite + TypeScript + React, SVG for the icon array and charts, D3 only for scales, lesson content as typed data files, a seeded random-number generator, Vitest for the math, zod to validate lesson files, and a GitHub Actions workflow that deploys to Pages.

**Design direction:** clean and quiet, built around one signature element: the crowd of dots that recurs in every lesson. One legible sans-serif family, a colorblind-safe palette where color always means the same thing, no decorative gradients, shadows, emoji or template chrome. The PRD holds the tokens and the list of patterns to avoid.

**Engineering principles:** lessons are data, widgets are self-contained components that know nothing about lessons, all probability math lives in one tested library, and every module has a short README so both people and the coding agent can find their way.

**How we judge it:** 5 to 10 people from the target audience try it, ideally while thinking aloud on a call. Look for whether they commit honestly to predictions, whether the reconcile moment surprises them, and whether they get the quick-check questions right afterward. What we learn feeds the PRD.

## Landscape

The field has excellent pieces but no complete product: sandboxes that explain, applets that need a teacher, and courses that drill puzzles. None closes the loop from diagnosis to lasting change.

| Resource | What it is | Does well | Falls short for our learner |
| --- | --- | --- | --- |
| [Seeing Theory](https://seeing-theory.brown.edu/) (Brown) | Free visual intro in 6 chapters, from basic probability to regression | Beautiful D3 explorables; award-winning | Now archived for reference; little practice, no feedback on misconceptions, no review |
| [Rossman/Chance applets](https://www.rossmanchance.com/applets/index2021.html) | Free applets for sampling, inference, probability (Monty Hall, Guess the p-value) | Gold standard for simulation-based inference in class | Built to accompany a textbook and an instructor; tools, not lessons |
| StatKey (Lock5) | Free bootstrap and randomization-test apps | Makes resampling easy to run | Same: a tool for a course, not a self-guided path |
| [Probability Playground](https://zenodo.org/record/8410951) | Explorer for 29 distributions and their relationships | Deep, consistent interface; 150+ proofs | Aimed at math-stats students; distributions, not everyday reasoning |
| [Brilliant](https://brilliant.org/topics/statistics/) | Paid app with interactive probability and statistics courses, now with an AI tutor | Polished, active, gamified; instant feedback | Puzzle-flavored (paradoxes, generating functions); not organized around known misconceptions or real-world decisions |
| Wolfram U, Coursera, Khan Academy | Video courses with quizzes | Broad coverage, free or cheap | Mostly passive video; quizzes test procedure more than intuition |
| [Calibrate Your Judgment](https://www.clearerthinking.org/post/2019/10/16/practice-making-accurate-predictions-with-our-new-tool) (Clearer Thinking) | Free calibration trainer with thousands of questions | Proven-style feedback on overconfidence | Trains confidence only, cut off from statistical concepts |
| CAOS and related concept inventories | Validated test items on statistical reasoning | Shows exactly which ideas students miss | Assessments, not instruction |

Two things stand out. The strongest pedagogy (simulation-based inference, natural-frequency training) lives in classrooms and research papers, not in self-serve products. And the strongest self-serve product (Brilliant) optimizes for engagement with clever problems rather than for the handful of ideas adults most often get wrong.

## Gaps

The gap is not a missing visualization; it is the missing loop around it: diagnose the wrong idea, confront it, rebuild it, and check that it lasts.

1. **Courses leave core misconceptions in place.** In the CAOS study (763 students, 20 institutions), average scores rose only 9 points, from 44.9% to 54.0%. Six misconceptions became *more* common by the end of the course, including inferring causation from correlation and using grand totals for conditional probabilities ([delMas et al., 2007](<https://www.stat.auckland.ac.nz/~iase/serj/SERJ6(2)_delMas.pdf>)).
2. **Learners hold right and wrong ideas at once.** Of 387 students who recognized a correct p-value interpretation, only 5% also rejected both incorrect ones; most accepted contradictory statements side by side. Recognition-style quizzes miss this entirely.
3. **Better formats help, but they are not enough.** Presenting a Bayesian problem in natural frequencies lifts accuracy from about 4% to 24% across 35 studies ([Weber et al., 2018](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6194348/)). Three quarters still fail, so people need training in *building* the representation, not just a nicer one handed to them.
4. **That training works and lasts, yet nobody ships it.** A two-hour computerized tutorial that taught people to construct frequency trees and grids beat formula training and showed no loss after 15 weeks; formula training decayed within weeks ([Sedlmeier and Gigerenzer, 2001](https://www.eurekalert.org/news-releases/471719)). It has stayed a research program.
5. **Tools simulate for the learner, not with the learner.** Applets run simulations well, but after a course only about 20% of students could say how to set up a simulation to estimate a probability. Learners need to design simulations, not just watch them.
6. **No retention or calibration loop.** Explorables have no spaced review, and calibration trainers live apart from concepts. No product asks "how sure are you?" on every answer and uses it.
7. **No maintained, complete free path.** Seeing Theory is archived; the applet collections assume a textbook and teacher.

The misconceptions most worth building around, all measured after a full course:

| Misconception | Evidence after an intro course | Module that targets it |
| --- | --- | --- |
| Rejecting the null means it is definitely false | 32% held it, up from 27% | Inference: p-values |
| A p-value is the probability the treatment works | Only 53% rejected this | Inference: p-values |
| A confidence level is the share of sample means in the interval | Only 44% rejected this | Inference: confidence intervals |
| Small and large samples vary equally | Only 32% knew small samples vary more | Chance and variability |
| Conditional probabilities use the grand total | 33% did this, up from 25%; no net gain | Conditional probability |
| Correlation implies causation | 36% held it, up from 27% | Study design and causation |
| Random assignment is the same as random sampling | 49% held it, up from 36% | Study design and causation |
| Base rates can be ignored | About 4% solve Bayesian tasks given probabilities | Base rates and Bayes |

Sources for the rows: CAOS figures from delMas et al. (2007); the base-rate row from the meta-analysis cited in item 3.

## Target audience

Primary: adults who took statistics once, kept little of it, and now meet uncertainty at work or in life. Secondary: students in an intro statistics course who want the intuition their class skips.

| Segment | Who | What they need it for | Starting point | Why us, not the alternatives |
| --- | --- | --- | --- | --- |
| **Primary: the post-course adult** | Analysts, product managers, clinicians and nurses, journalists, grad students in applied fields, policy staff | Reading studies and A/B tests, interpreting test results, judging claims in the news | Knows the words, distrusts their intuition, short on time | Classroom applets need a teacher; Brilliant is puzzle-first; this is built around the decisions they actually face |
| **Secondary: the current student** | College intro stats, AP Statistics, nursing and psychology programs | Passing, and actually understanding what they compute | Procedures without meaning; high anxiety | A self-paced companion that fixes the exact misconceptions their exams probe |
| **Later: teams and instructors** | Data teams onboarding non-analysts; instructors wanting assignable modules | Shared vocabulary; measurable concept gains | Varies | Class or team mode with misconception dashboards, after the core proves itself |

Design for the primary learner first: assume basic arithmetic and fractions but no algebra beyond that, sessions of 10 to 15 minutes, and contexts drawn from health, work and news rather than dice and urns. A student will still get value; a puzzle-lover can go elsewhere.

Open question for discovery: which single primary sub-segment to launch with. Clinicians and health-adjacent learners fit the Bayes module best; analysts and product managers fit the inference modules and may pay more.

## Learning science and pedagogical principles

Eight principles drive the design; the first three are specific to statistical reasoning and are where we differentiate, the rest are well-established general learning science.

| Principle | Evidence | Design rule it creates |
| --- | --- | --- |
| **Build representations, don't memorize rules** | Training people to construct frequency trees and grids beat formula training on immediate gains and lasted 15 weeks without decay ([Sedlmeier and Gigerenzer](https://www.eurekalert.org/news-releases/471719)) | Learners drag people into icon arrays and fill frequency trees themselves before any formula appears; formulas arrive last, as shorthand for what they built |
| **Natural frequencies first** | Bayesian accuracy rises from about 4% to 24% when information comes as counts instead of probabilities ([Weber et al.](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6194348/)) | Every probability problem starts as "out of 1,000 people"; conversion to percentages is its own practiced skill |
| **Simulation before theory** | Simulation-based curricula show promising gains in understanding and retention, and narrow gaps between students of different math preparation ([CAUSE](https://causeweb.org/cause/node/24300)) | Inference is taught as "what would happen if nothing were going on?": learners specify and run the null simulation themselves, then meet the formula |
| **Confront misconceptions directly** | Misconceptions survive and even grow through ordinary instruction ([delMas et al.](<https://www.stat.auckland.ac.nz/~iase/serj/SERJ6(2)_delMas.pdf>)) | Every lesson is built around one named misconception: elicit it, produce the surprise, then explain why the intuition fails |
| **Predict, observe, explain** | General finding: committing to a prediction makes the result memorable and exposes the learner's model | No simulation runs until the learner has made a prediction and rated their confidence |
| **Contrasting cases** | Students accept correct and incorrect interpretations side by side | "Which of these statements are valid?" items with near-miss pairs; credit only for getting the whole set right |
| **Retrieval, spacing, interleaving** | Well-replicated across domains; exploratory tools skip all three | Short spaced reviews keyed to each misconception; mixed problem sets so learners must first decide *which* idea applies |
| **Calibration as a habit** | Calibration training measurably reduces overconfidence, though gains are modest | Every answer carries a confidence rating; learners see their calibration curve grow over the course |

Two cross-cutting rules follow. Keep cognitive load low: one manipulable variable per interaction, and context stories short. Teach for transfer: each concept reappears in at least three domains (health, work, news) so the learner abstracts the structure, not the story.

## Scope and curriculum

Eight modules, each organized around the misconceptions in the Gaps table, released in three waves. Version 1 ships modules 1 to 3: the foundation plus the flagship Bayes module, which has the strongest teaching evidence and the clearest real-world stakes.

| # | Module | Core idea | Signature interaction | Wave |
| --- | --- | --- | --- | --- |
| 1 | Chance and variability | Randomness is lumpy; small samples swing more | Predict the spread of results from 10 vs 1,000 trials, then run both | V1 |
| 2 | Conditional probability | "Out of whom?" decides the answer | Pick the right denominator in a two-way table by highlighting the group | V1 |
| 3 | Base rates and Bayes (flagship) | A positive test means less than it seems when the condition is rare | Build a 1,000-person icon array and frequency tree for a screening test | V1 |
| 4 | Distributions and spread | Shape, center, spread; not everything is bell-shaped | Sketch the histogram you expect, then compare to real data | V2 |
| 5 | Sampling distributions | Statistics vary from sample to sample, predictably | Draw many samples and watch the distribution of means form | V2 |
| 6 | P-values by simulation | How surprising is this result if nothing is going on? | Set up and run the null simulation yourself | V2 |
| 7 | Confidence intervals | The method captures the truth 95% of the time; any one interval may miss | Generate 100 intervals and count the misses | V2 |
| 8 | Study design and causation | Random sampling vs random assignment; confounding; Simpson's paradox | Assign treatments yourself and see confounders balance out | V3 |

A thin calibration thread runs through all modules, plus a short capstone per wave that mixes problems from every module.

**In scope for V1:** modules 1 to 3; the core loop; a tagged item bank of about 150 items; spaced review; a pre-test, post-test and 4-week delayed test; web on desktop and mobile.

**Out of scope for V1:** accounts beyond simple sign-in; AI-graded free text (V2); instructor dashboards; regression, ANOVA and the distribution zoo; statistical software; derivations and proofs.

## Product design

Every lesson runs the same six-step loop, so learners always commit to a belief before they see the answer, and every idea comes back for review days later.

&#91;embedded content: core learning loop · 6 steps\]

If the reconcile step shows the learner still holds the misconception, the loop repeats steps 2 and 3 with a new example before moving on.

**Activity types.** Five reusable interaction templates cover all eight modules, which keeps engineering and authoring cost down.

| Activity | What the learner does | Trains |
| --- | --- | --- |
| Predict-then-run | Sets a slider or sketches a histogram, rates confidence, then runs the simulation | Intuition about variability and surprise |
| Build the representation | Colors dots in a 1,000-person icon array or fills a frequency tree | Base rates, conditional probability |
| Set up the simulation | Chooses what to randomize and what to count, then runs it | Inference by simulation |
| Which statements are valid? | Judges a set of near-miss interpretations; credit only for the whole set | Breaking contradictory beliefs |
| Spot the error | Finds the flaw in a headline, chart or claim | Transfer to real life |

**Feedback rules.** Wrong answers are diagnosed, never just marked: each distractor is tagged with the misconception it reveals, and feedback names it in plain words ("you answered how accurate the test is, not how likely she is to be sick"). Confidence changes the tone: a confident wrong answer gets the strongest surprise and a scheduled review sooner.

**Example lesson: "The positive test" (module 3, about 12 minutes).**

1. **Commit.** "A screening test catches 90% of people with a condition that 1 in 100 people have, and wrongly flags 9% of healthy people. Your friend tests positive. How likely is she to have it?" The learner sets a slider and a confidence rating.
2. **Build.** A grid of 1,000 people appears. The learner colors the 10 who have the condition, marks the 9 of them who test positive, then marks the 89 false positives among the 990 healthy people.
3. **Reconcile.** The app counts the positives: 98 people, of whom only 9 are sick, about 9%. The learner's guess sits on the same bar. A guess near 90% triggers the base-rate neglect explanation; other errors get their own.
4. **Explain.** The learner picks the correct explanation from four near-miss options, then sees the frequency tree that summarizes what they built.
5. **Vary.** The learner predicts what happens when the condition affects 1 in 5 people, then drags the prevalence slider to check.
6. **Transfer.** The same structure reappears as a workplace drug test, a spam filter, and a news headline about a new cancer blood test.
7. **Close.** A calibration recap, and the misconception is scheduled for review in two days.

**Motivation.** Use streaks and progress lightly; the main reward is the moment of surprise and a visible calibration curve that improves. Avoid points for speed, which rewards guessing.

## Implementation

A web-first app where lessons are data, simulations and all math run deterministically in the browser, and AI is limited to judging and coaching explanations, never to computing answers.

&#91;embedded content: system architecture · 5 parts\]

The player pulls lessons and items from the content repo, reports each answer to the learner model, which picks what comes next and when to review, and logs every event for analysis.

| Layer | Choice | Why |
| --- | --- | --- |
| Front end | TypeScript, React (or Svelte), responsive web; installable as a PWA | One codebase for laptop and phone; no app-store friction |
| Simulations | D3 for charts, Canvas or WebGL for 1,000-dot grids and fast resampling; seeded random numbers | Smooth at 10,000 draws; seeded runs can be replayed for feedback and debugging |
| Content | Lessons as JSON or MDX that compose the five activity templates; items carry misconception tags, distractor diagnoses and difficulty | Authors add lessons without engineering; tags power both feedback and the learner model |
| Learner model | Per-misconception mastery estimate (a simple Bayesian knowledge-tracing variant), confidence-weighted | Targets review at the beliefs still wrong, not at whole topics |
| Review scheduler | An open spaced-repetition algorithm such as FSRS, applied to misconception tags | Proven scheduling without inventing our own |
| Back end | Postgres via a managed service (e.g. Supabase) for auth, progress and events | Cheap and fast for a small team |
| AI (V2) | A language model grades free-text explanations against an author-written rubric, offers Socratic hints, and drafts new context variants for human review | Judging explanations is where AI adds most; numbers always come from code, so the model cannot get the math wrong |
| Analytics | Event stream of predictions, confidence, answers, time and hint use; feature flags for A/B tests | Lets us measure learning, not just engagement |

**Accessibility.** Every simulation gets a text summary and keyboard controls; icon arrays use color-blind-safe palettes plus shape; motion respects reduced-motion settings.

**Authoring.** A small internal editor previews a lesson as the learner sees it and lints for missing misconception tags or distractor feedback. Budget most of the effort here: content quality, not code, is the product.

## Reuse and licensing

Reuse ideas, research designs, open text and real datasets freely; write our own code. What is new here is the lesson structure (the loop plus misconception tags), and no existing codebase is built around it.

| Resource | License or terms | What to take | Verdict |
| --- | --- | --- | --- |
| Research designs: frequency grids and trees, icon arrays, natural-frequency wording | Methods are not copyrightable; cite the papers | The core of module 3 and the build activity | Reimplement and cite |
| [OpenIntro textbooks and datasets](https://openintro.org/license) | CC BY-SA 3.0; derivatives must stay CC BY-SA; no OpenIntro branding | Real datasets, contexts and exercise ideas for transfer items | Adapt with attribution |
| [Seeing Theory](https://awesome.ecosyste.ms/projects/github.com%2Fseeingtheory%2FSeeing-Theory) | Repo marked Apache-2.0; README asks for educational, non-commercial use; unmaintained since 2019 | Visual style, animation ideas | Inspiration; porting its page-specific code would cost more than writing fresh |
| Rossman/Chance applets, StatKey | No open license found | Activity designs such as Random Babies and Guess the p-value | Ideas only |
| CAOS and ARTIST items | Access-controlled through registration; not openly licensed | The list of target misconceptions | Write our own items; ask permission before any formal use |
| Calibrate Your Judgment | Public description and scoring-rule paper | How to score confidence | Ideas only |
| D3 and other libraries | Permissive open-source licenses | Scales, shapes, transitions | Use directly |

**Our own licensing:** code under MIT, lesson content under CC BY-SA 4.0. That keeps the project free, lets others build on it, and satisfies OpenIntro's share-alike terms if we adapt their material. Keep an ATTRIBUTION file from day one listing every adapted source.

## Roadmap and evaluation

Four phases over roughly 30 weeks, each ending in a gate that measures learning, not just usage. Durations and thresholds below are proposals to revisit after discovery.

&#91;embedded content: roadmap · 4 phases, 3 gates (proposed, durations estimated)\]

Gates are the diamonds: no phase starts until the one before has shown that people actually learned and kept it.

**How we measure learning.**

- **Pre, post and delayed tests** on held-out items the lessons never show, drawn from or modeled on CAOS and published Bayesian-reasoning tasks. The delayed test at 4 weeks is the one that counts; the research on rule training shows why, since it looked fine at first and then decayed.
- **Transfer items** in contexts the course never used, to check learners carry the structure, not the story.
- **Misconception rates**, item by item, compared with the CAOS baselines in the Gaps table.
- **Calibration**: Brier score and the gap between stated confidence and accuracy, tracked over time.
- **Controlled comparisons**: the prototype against a text-and-diagram version of the same content; later, A/B tests of single design choices such as prediction-first or not, building the array versus being shown it.
- **Product health, secondary**: lesson completion, return rate for spaced review, time per lesson.

**Risks and mitigations.**

| Risk | Mitigation |
| --- | --- |
| Learners skip predictions or guess to get to the answer | Make the prediction the only way forward; reward calibration, never speed |
| Content takes far longer to author than code | Five reusable templates, an authoring linter, and AI-drafted variants with human review |
| Brilliant or another incumbent ships something similar | Compete on measured learning and real-world contexts; publish the outcome data |
| AI grading misjudges explanations | Hold AI grading to agreement with human raters before launch; keep multiple-choice paths for every concept |
| Oversimplifying makes experts distrust it | Expert review of each module; footnotes linking to the full treatment |
| Engagement fades after the novelty | Short sessions, visible calibration progress, spaced review nudges |

**Decisions and open questions.** Decided: free for the foreseeable future, built solo with a coding agent, hosted on GitHub Pages until a backend is needed. Still open: which launch segment you can reach most easily, and the project's name.

## Sources

- [delMas, Garfield, Ooms and Chance (2007), Assessing students' conceptual understanding after a first course in statistics](<https://www.stat.auckland.ac.nz/~iase/serj/SERJ6(2)_delMas.pdf>), Statistics Education Research Journal: CAOS pre/post results and misconception rates
- [Weber, Binder and Krauss (2018), Why can only 24% solve Bayesian reasoning problems in natural frequencies](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6194348/), Frontiers in Psychology: summarizes the McDowell and Jacobs (2017) meta-analysis
- [APA release on Sedlmeier and Gigerenzer (2001), Teaching Bayesian reasoning in less than two hours](https://www.eurekalert.org/news-releases/471719): representation vs rule training, 15-week retention
- [CAUSE research topic: simulation-based inference](https://causeweb.org/cause/node/24300): history and outcomes of SBI curricula
- [Seeing Theory](https://seeing-theory.brown.edu/): archived visual introduction
- [Rossman/Chance Applet Collection](https://www.rossmanchance.com/applets/index2021.html)
- [Probability Playground](https://zenodo.org/record/8410951)
- [Brilliant: statistics courses](https://brilliant.org/topics/statistics/)
- [Clearer Thinking: Calibrate Your Judgment](https://www.clearerthinking.org/post/2019/10/16/practice-making-accurate-predictions-with-our-new-tool)
