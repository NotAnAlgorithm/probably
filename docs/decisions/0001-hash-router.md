# 0001 Use hash routing on GitHub Pages

## Context

GitHub Pages serves static files. The application needs URLs people can open or reload directly, including lesson URLs under the repository path.

## Decision

Use React Router's `HashRouter` at the browser entry point. Start with the landing route at `#/`. Unknown hashes return to that route until M7 adds the 404 page.

## Consequences

The fragment keeps route matching in the browser. GitHub Pages receives the same request for the application document for every hash route. The layout's skip link moves focus directly to the main landmark so the route fragment stays intact.
