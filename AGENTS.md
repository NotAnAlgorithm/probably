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
