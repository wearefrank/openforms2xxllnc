---
sidebar_position: 20
---

import CleanupFlow from './_diagrams/cleanup-flow.svg';

# Source cleanup subflow

This is the optional final subflow of [two-way communication](./two-way-communication.md). Cleanup is **disabled by default**. It does not delete documents from the xxllnc case.

:::info[Availability]
Source cleanup is introduced by [pull request #144](https://github.com/wearefrank/openforms2xxllnc/pull/144) and is not part of release 1.2.10. Without it, the integration never deletes source objects or documents. The property that enables cleanup is not named here until it is confirmed.
:::

<CleanupFlow className="waf-flow" role="img" aria-labelledby="cleanup-flow-title cleanup-flow-description" />

## What gets deleted

When cleanup is enabled, the integration queues a separate cleanup command after every document upload has received a StUF `Bv03` acknowledgement. A valid submission with no documents can still enter cleanup. Rejected submissions and failed uploads do not trigger it.

1. Delete each distinct attachment or result PDF referenced by Open Forms from the Documenten API.
1. Once document cleanup succeeds, delete the source object from the Objects API **only for the notification route**. Direct submissions have no source object to delete, so they only need the document step. Document cleanup does not require a link to a source object.

## Permissions and recovery

:::warning[Before enabling cleanup]
Confirm that the source files can be deleted. Give the integration's credentials DELETE access to the dedicated document types and, for the notification route, to the dedicated object type. Keep those permissions limited to the source resources used by this integration.
:::

A DELETE returning `200` or `204` succeeds. A `404` or `410` means the resource is already absent and also counts as success. Other failures go to the cleanup ErrorStore, independently of submission and upload failures.

If cleanup is only partially complete, fix the cause of the failing DELETE and retry the stored cleanup message. Already-deleted resources do not block the retry. Do not replay the upload: the documents have already been added to the case. See [Automatic ErrorStore retries](../../deploy-and-configure/automatic-errorstore-retries.md) to schedule cleanup retries separately.
