---
sidebar_position: 50
---

# Releases

## Where to find a release

- [GitHub releases](https://github.com/wearefrank/openforms2xxllnc/releases) hold the release notes. Up to `v1.2.10` they have no attached files.
- [CHANGELOG.md](https://github.com/wearefrank/openforms2xxllnc/blob/main/CHANGELOG.md) lists all changes by version.
- The Docker image `wearefrank/openforms2xxllnc` is published on Docker Hub with the tags `latest`, `X.Y.Z`, `X.Y` and `X`.

Versions follow [semantic versioning](https://semver.org/). A breaking change increases the major version. See [Build and release](../develop/build-and-release.md) for the rules.

## Recent versions

| Version | Date | Notable changes |
| --- | --- | --- |
| 1.2.10 | 2025-11-27 | Frank!Framework `9.1.1-20251108.110041`. CI and workflow maintenance. |
| 1.2.9 | 2025-04-01 | The initiating organisation is matched on the KvK number in the case's `extraElement` named `kvkNummer`, instead of `inn.nnpId`. Frank!Framework `9.1.0-20250328.042332`. |
| 1.2.8 | 2024-12-02 | The message store listeners use transaction attribute `Required` instead of `RequiresNew`, and no longer set `statusValueInProcess="I"`. |
| 1.2.7 | 2024-12-02 | XPath expressions use wildcard namespaces. The object UUID is used as correlation ID. |

Older versions are in the changelog.

## Not yet released

- **Source cleanup**, [pull request #144](https://github.com/wearefrank/openforms2xxllnc/pull/144). It adds the [cleanup subflow](../use-and-operate/workflows/source-cleanup.md), a `Bv03` check on uploads, filtering of non-create notifications and `cleanup-submission` retry settings.

## Compatibility

| Item | Version |
| --- | --- |
| Frank!Framework | See the [platform requirements](../deploy-and-configure/platform-requirements.md#runtime). |
| Helm chart | Chart `1.1.1` has `appVersion` `1.2.4`, and the chart's image tag follows `appVersion` unless you set `image.tag`. Check the chart version against the release you want before you deploy. |

## Upgrade checklist

1. Read the changelog for every version between yours and the target. Look for `BREAKING` entries.
1. Compare the [properties](../reference/properties.md) of the target version with your configuration. The Helm chart maps only the properties it knows. Check its rendered ConfigMap.
1. Do not clear the queue database as part of an upgrade. It holds waiting and failed submissions.
1. Check the [platform requirements](../deploy-and-configure/platform-requirements.md) of the target version, in particular the Frank!Framework version.
1. After the upgrade, run a synthetic submission end to end and check the receivers.
