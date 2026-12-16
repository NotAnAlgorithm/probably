# probably

**Thinking in chances** is a free pilot of five interactive lessons on chance, conditional probability, and base rates. Each lesson asks you to make a prediction, test it by building a representation or running a simulation, and apply what you learned in a new context.

The [GitHub Pages site](https://notanalgorithm.github.io/probably/#/) follows the deployed main branch. See the [PRD](docs/PRD.md) for the build plan and [research notes](docs/RESEARCH.md) for the learning design.

## Run locally

Use Node.js 24 or another version supported by [the package manifest](package.json).

```sh
npm ci
npm run dev
```

Open the URL Vite prints. The course landing route is `#/`. Open `#/learn/sample` for the three-step sample and `#/dev/widgets` for the development widget gallery.

## Check and build

```sh
npm run lint
npm run type-check
npm test
npm run format:check
npm run build
npm run preview
```

Vite writes the static site to `dist/`. Use the URL printed by `npm run preview` to check that build. Run `npm run format` to apply Prettier formatting.

## Deploy to GitHub Pages

1. In the GitHub repository, open **Settings → Pages** and select **GitHub Actions** as the publishing source. [GitHub Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)
2. Push to `main`. The [deployment workflow](.github/workflows/deploy.yml) installs dependencies, runs lint, type-checking, tests and formatting checks, then builds and publishes `dist/`.
3. Open the Pages URL from the successful deployment in the **Actions** tab.

## Browser checks

Install Chromium once with `npx playwright install chromium`, or set `CHROMIUM_PATH` to an installed executable. Run `npm run test:browser` to build and serve the production site locally. The suite uses Playwright and axe-core to exercise desktop and narrow layouts, reduced motion, keyboard navigation, saved progress, the opening prediction and a full course attempt.

Follow the [pilot protocol](docs/pilot-protocol.md) for learner testing. Browser emulation cannot establish physical phone performance or screen-reader usability.

## Add a lesson

Follow the PRD’s [content model](docs/PRD.md#3-lesson-engine-and-content-model) and [engineering conventions](docs/PRD.md#7-engineering-conventions).

1. Define a typed lesson in `src/content/lessons/<slug>.ts` with a title, hook, estimated minutes, seed, misconception IDs, steps, and a three-line recap.
2. Add the lesson to `src/content/course.ts` and its public metadata to `src/content/courseOutline.ts` and use misconception IDs from `src/content/misconceptions.ts`. Cross-step references must point to earlier steps in the lesson.
3. Run `npm test` to validate the lesson. Open `#/learn/<slug>` and review the flow with keyboard navigation and reduced motion enabled.

## Licenses

- Code is licensed under the [MIT License](LICENSE).
- Original lesson content is licensed under [Creative Commons Attribution-ShareAlike 4.0 International](LICENSE-CONTENT).
- See [Attributions](ATTRIBUTION.md) for third-party materials.
