---
sidebar_position: 40
---

# Build and release

## Pipelines

The workflows call shared workflows from [wearefrank/ci-cd-templates](https://github.com/wearefrank/ci-cd-templates), pinned to a release.

| Workflow | Runs when | What it does |
| --- | --- | --- |
| Continuous Integration (`ci.yml`) | A pull request targets `main` or `master`. | Computes the next version reference, then runs the shared generic CI. That updates the build information and builds the Docker image. |
| Release (`release.yml`) | A commit lands on `main` or `master`. | Determines the next version from the commit messages. If a release is due: runs CI, then creates the tag, `CHANGELOG.md`, the release commit and the GitHub release, then publishes the Docker image. |
| Documentation (`documentation.yml`) | A pull request or push changes `docusaurus/**`. | Builds the site. On `main`, it publishes the site to GitHub Pages. See the [Docusaurus README](https://github.com/wearefrank/openforms2xxllnc/blob/main/docusaurus/README.md). |
| Bump F!F Version (`bump-ff-version.yml`) | Mondays at 05:00 and on request. | Proposes a Frank!Framework version bump. A manual run takes a version tag, default `latest`. |
| Post-run Cleanup | After CI or Release completes. | Deletes the `pre-build-*` and `build-*` artifacts of the run. |

Dependabot proposes npm updates for `docusaurus` and GitHub Actions updates, weekly. The workflows need the secrets `WEAREFRANK_BOT_PAT`, `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN`.

## Commit messages decide the version

Releases follow [Conventional Commits](https://www.conventionalcommits.org/) and [semantic versioning](https://semver.org/). Write meaningful messages: they become the release notes.

| Commit type | Release created |
| --- | --- |
| `feat` | Minor |
| `fix`, `perf`, `revert`, `docs`, `style`, `refactor`, `test`, `build`, `ci` | Patch |
| `chore` | None |
| Any type with a `BREAKING` note | Major |

A breaking change has `BREAKING: <description>` on the last line of the commit message. A commit with `[skip ci]` in its message does not release. The release tooling is configured for the branches `main` and `1.0.x`, but the Release workflow only runs for `main` and `master`.

:::warning[Documentation commits release a new image]
A commit of type `docs` creates a patch release and publishes a new Docker image, even if no application file changed. Choose the commit type deliberately. A documentation-only change can use a type that does not release, such as `chore`.
:::

## What a release produces

- A Git tag `vX.Y.Z`, a GitHub release with notes and an updated `CHANGELOG.md`.
- A Docker image on Docker Hub for `linux/amd64` and `linux/arm64`. CONTRIBUTING lists the tags `latest`, `X.Y.Z`, `X.Y` and `X`.
- GitHub releases up to `v1.2.10` have no files attached. The configuration-only `.jar` that CONTRIBUTING lists as a deliverable is not attached to them. See [Use as a component](./use-as-component.md).

## Version information

The release updates `instance.version` in `src/main/resources/BuildInfo.properties`.

:::warning[Other version fields do not follow the release]
At release 1.2.10, `configuration.version` in `src/main/configurations/xxllnc/BuildInfo.properties` is still `1.0.0` and `softwareVersion` in `publiccode.yaml` is `6.7.5`. The release configuration lists `configurations/xxllnc/BuildInfo.properties`, a path that does not exist from the repository root. Use `instance.version` to identify a build until this is fixed.
:::

## Bump the Frank!Framework version

The Frank!Framework version is pinned, not `latest`. The weekly workflow proposes bumps. To bump by hand:

1. Find the new tag on [Docker Hub](https://hub.docker.com/r/frankframework/frankframework/tags).
1. Replace `FF_VERSION` in the `Dockerfile`.
1. Replace the default `FF_VERSION` in `docker-compose.frank.dev.yaml`. Do not replace the `-` in `${FF_VERSION:-<tag>}`.
1. Replace `ff.version` in `frank-runner.properties`.
1. Start the Frank!Runner once so it replaces `FrankConfig.xsd` in `src/main/configurations` and `src/main/configurations/<name>`. Revert any change it makes to `.gitignore`.
1. Run the [SoapUI end-to-end tests](./testing.md).
1. Commit with `build(dependencies): bump f!f version to <tag>` and open a pull request.
