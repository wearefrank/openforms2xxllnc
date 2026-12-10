# Openforms2xxllnc documentation

The [documentation site](https://wearefrank.github.io/openforms2xxllnc/) uses [Docusaurus](https://docusaurus.io/). The pages live in [`docs/openforms2xxllnc`](./docs/openforms2xxllnc/index.md). Follow the [writing and sidebar conventions](./docs/_README.md) when adding pages.

## Standard layout

The documentation of a component uses the same top-level sections as every other WeAreFrank! component. Leave out a section that does not apply, but keep the names and order, so links and navigation work the same everywhere.

```txt
docs/openforms2xxllnc
-- index.md                 Overview: purpose, connected systems, documented version
-- deploy-and-configure/    Platform requirements, deployment, configuration
-- use-and-operate/         Functional behavior, workflows, operations, troubleshooting, privacy
-- develop/                 Architecture, local development, testing, build and release, reuse
-- reference/               Properties, adapters, interfaces
-- releases/                Versions, compatibility, upgrade notes
```

1. Keep Frank!Framework topics that apply to every application, such as database connections or endpoint security, out of these pages. State the requirement on the **Platform requirements** page and link to the platform documentation for the how.
1. Document what the integration needs, not what the platform does. Links point from the component to the platform, never the other way around.
1. Keep the documentation in this repository. Other repositories that use the component link to these pages instead of copying them.
1. Mark behavior that depends on an unreleased change, and name the change.

## Develop and build locally

Use Node.js 24 to match CI. From this directory:

```bash
npm ci
npm start
```

To check links and generate the static site in `build`, run `npm run build`. Preview the result with `npm run serve`.

## Publish to GitHub Pages

The [Documentation workflow](../.github/workflows/documentation.yml) builds pull requests that change the site. It publishes documentation changes on `main`, independently of the application release. You can also run the workflow manually from `main` to republish the site.

In the repository's **Settings > Pages**, set **Source** to **GitHub Actions**. The `github-pages` environment must allow deployments from `main`. There is no `gh-pages` branch to maintain.
