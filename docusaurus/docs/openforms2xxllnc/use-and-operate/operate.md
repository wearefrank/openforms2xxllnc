---
sidebar_position: 20
---

# Operate the integration

This page is for the people who keep the integration running. Use [Troubleshooting](./troubleshooting.md) when you start from a symptom.

## What runs

Three receivers read from database-backed queues. Each polls its queue every 5 seconds. `<instance>` is the value of `instance.name`.

| Receiver | Queue slot | What it does |
| --- | --- | --- |
| `WorkflowSelector` | `<instance>/WorkflowSelector` | Converts the submission and runs the [two-way communication workflow](./workflows/two-way-communication.md) in one step. Queues the upload command or the rejection email. |
| `Handler_AddDocumentsToCaseCommand` | `<instance>/AddDocumentsToCaseCommand` | Adds the documents of one submission to the case, one document at a time. |
| `Handler_SendNoReplyUserEmailCommand` | `<instance>/SendNoReplyUserEmailCommand` | Sends one rejection email. Active only when SMTP is enabled. |

The per-document handler `Handler_AddDocumentToCaseCommand` is not a queue. The upload receiver calls it directly. See the [adapter reference](../reference/adapters.md).

## Message life cycle

A queued message has one of three states in `IBISSTORE`.

| State | Meaning |
| --- | --- |
| Available (`M`) | Waiting for its receiver. |
| Processed (`A`) | Handled successfully. Processed messages move to the message log and are not deleted by the integration. |
| Failed (`E`) | The receiver failed. The receivers have `maxRetries="0"`, so a failure goes to the error storage immediately. Nothing retries it unless you enable [automatic retries](../deploy-and-configure/automatic-errorstore-retries.md) or retry it yourself. |

Processed and failed messages contain the form data. See [personal data and retention](./privacy.md).

## Routine checks

1. Failed messages: look at the error storage of the three slots. Every failed message needs a decision.
1. Waiting messages: check that the oldest available message in each slot is recent. Old available messages mean the receiver is stopped or the database is unreachable.
1. Receiver state: all three receivers should be started, unless you paused `WorkflowSelector` on purpose.
1. Subscription (notification route): confirm in the Notificaties API that the subscription exists and that its callback URL still points to the integration.
1. Credentials and certificates: check the expiry of the accounts and certificates behind the [aliases](../deploy-and-configure/platform-requirements.md#credential-aliases).
1. Backend availability: the case system and the Documenten API must be reachable from the integration.

## Retry or replay a failed message

Retry from the **stage that failed**. Do not submit the form again.

1. Open the failed message in the error storage and read its Ladybug report to find the failing call.
1. Fix the cause: a service that was down, a missing permission, a wrong template name or a wrong case number.
1. Decide whether a retry is safe for the stage:

   | Stage | Retry guidance |
   | --- | --- |
   | `WorkflowSelector` | Safe once the cause is fixed. Nothing is uploaded in this stage. Queued commands use a message ID built from the case number and the Open Forms reference, and are only stored when that ID is not already stored, so the same command is not queued twice. |
   | `AddDocumentsToCaseCommand` | The retry unit is the whole command. In release 1.2.10 the integration does not record which documents it already added, so a retry after a partial success adds those documents again. Check the case first. |
   | `SendNoReplyUserEmailCommand` | If the relay accepted the message before the failure was reported, a retry sends a second email. Check the relay's log first. |

1. Retry the message, then verify the result on the case, in the mailbox or in the target system.

An ambiguous outcome, such as a timeout after a StUF upload, must be resolved with the operator of the case system before you replay it.

## Pause and resume

- Use the [scheduled start and stop](../deploy-and-configure/scheduled-start-stop-receiver.md) to pause `WorkflowSelector` during a planned window. The integration still accepts submissions and notifications. They wait in the queue.
- Pausing `WorkflowSelector` does not stop the upload or email receivers. They continue with the work they already have.
- You can also stop and start a receiver in the Frank!Console.

## Plan a backend maintenance window

1. Announce the window. Submitters keep seeing a successful Open Forms confirmation while processing is paused.
1. Pause `WorkflowSelector` shortly before the window. Wait until the upload and email queues are empty.
1. Do the maintenance.
1. Resume `WorkflowSelector`. Check that the backlog shrinks and that a synthetic submission completes through its expected final stage.
1. Review failed messages created during the window.

## Monitoring and alerting

The Docker image and the Helm chart use the health endpoint `/iaf/api/server/health`. It reports whether the application runs, not whether the case system accepts uploads. Consider alerting on:

- any failed message in one of the three slots,
- the age of the oldest available message per slot,
- a stopped receiver outside a planned window,
- HTTP errors returned by the two [offered endpoints](../reference/interfaces.md),
- no completed submission within the interval you expect.

## Rotate credentials

1. Update the credential in the platform's secret store.
1. Make the platform reload it. How depends on the platform, for example by restarting the pods.
1. The authorization header for the Documenten API is cached for 550 seconds in the `GenerateAuthorizationHeaderForDocumentenApi` adapter, so a rotated credential for that API can take up to that long to take effect.
1. To rotate `forms-object-callback`, change the secret in the integration and in the Notificaties API subscription at the same time. Until both match, callbacks fail with `401`.
