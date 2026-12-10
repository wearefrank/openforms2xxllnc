---
sidebar_position: 30
---

# Troubleshooting

Start with the **last confirmed side effect**, not the HTTP status Open Forms received. A `201` means the submission was accepted or the notification was handled. It does not confirm a case upload, an email or a cleanup. Test notifications also return success without queueing work.

## Locate the submission

1. Note the registration route, the time, the Open Forms `public_reference` and the target `zaaknummer`. On the notification route, the object UUID (the last segment of the object URL) is the correlation ID. Treat these identifiers as sensitive.
1. In the Frank!Console, check the receiver state, the queued messages and the error storage of the three [slots](./operate.md#what-runs).
1. In Ladybug, follow the correlation ID or the **Case Reference** column. Find the first failing call and its response. Do not paste whole reports, SOAP bodies, files or authorization headers into a support ticket.

## Diagnose by symptom

| Symptom | What to check | Safe next action |
| --- | --- | --- |
| Callback rejected | A missing `Authorization` header gives `403`. A value that does not match gives `401`. The callback alias is separate from the credentials for outbound calls. | Compare the subscription, the proxy's header forwarding and the alias. A test notification proves reachability, not object retrieval. |
| No notifications arrive | Nothing in the integration creates the subscription automatically. Check that it was created, its `objectType` filter and that the callback URL, including the `/api` prefix, is reachable from the Notificaties API. | Create the subscription as described in [Create the Notificaties API subscription](../deploy-and-configure/registration.mdx#create-the-notificaties-api-subscription), or fix the existing one. |
| Callback succeeds, nothing starts | Check `kanaal`, the object URL and whether `WorkflowSelector` runs. The integration must reach the Objects API itself. | Verify access to `resourceUrl` from the integration. Resume a paused receiver rather than submitting again. |
| Submission failed in `WorkflowSelector` | Find the exception in the report. The [glossary](#exception-glossary) explains each name. | Compare the stored object with the [input contract](./workflows/input.md). A retry alone cannot fix a wrong form design or case number. |
| Rejection instead of an upload | Check the ordered conditions: case found, initiator matches, case open. | Check the [reason-specific mail settings](../deploy-and-configure/rejection-email.mdx). Do not tell an unmatched submitter whether another person's case is closed. |
| Accepted, but no documents and no error | The upload command is only queued when the object contains at least one URL in `attachments` or `pdf_url`. | Check the form's attachment fields and the object. |
| Upload failed or only some documents arrived | Inspect, per document, the metadata call, the content call, the identifier response and the final StUF response. | Check the case for documents already added. The retry unit is the whole command. See [retry or replay](./operate.md#retry-or-replay-a-failed-message). |
| Upload reported as successful, file missing | In release 1.2.10 an error response from xxllnc is not checked, so the message can succeed without the document being stored. | Verify on the case. Compare the StUF response in the report with the case. |
| Expected email missing | Distinguish "no mail command queued" from "mail command failed". Inspect the selected reason, the template name, the recipient and the SMTP response. | Use the [delivery checks](../deploy-and-configure/rejection-email.mdx#check-delivery). A timeout after the relay accepted the message may already have sent it. |
| Cannot find a field in a stored message | JSON keys that start with a digit were renamed. | See [keys that are not valid XML names](./workflows/input.md#keys-that-are-not-valid-xml-names). |
| Nothing is processed | A stopped or scheduled-off `WorkflowSelector`, an unreachable database, or a failing health check. | Check the receiver state, the schedule and `/iaf/api/server/health`. |
| A message is retried more often than the limit | The first retry is not counted. | See [how the limit works](../deploy-and-configure/automatic-errorstore-retries.md#how-the-limit-works). |
| Files are on the case but source resources remain | Cleanup is off by default and is not part of release 1.2.10. If enabled, check whether every upload was acknowledged and which DELETE failed. | Fix permissions or connectivity and retry **cleanup only**. See [source cleanup](./workflows/source-cleanup.md). |

## Exception glossary

These are the names of the exception steps in the adapters. They appear in the error storage and in Ladybug.

| Name | Raised when |
| --- | --- |
| `NotImplemented_Exception` | The submission has no `gegevenstweewegcommunicatie` section, so no workflow matches. |
| `UwGegevensMissing_Exception` | The submission has no section whose name starts with `uw-gegevens`. |
| `UwGegevensSubjectUnauthenticated_Exception` | The selected field set is not an authenticated one: not a person with DigiD or an organisation with eHerkenning. |
| `UwGegevensSubjectFallthrough_Exception` | The field set is neither a DigiD person nor an organisation. A defensive branch. |
| `SoapFault_Exception` | A call to an xxllnc StUF service failed at transport or SOAP level. |
| `CaseNotFound_Exception` | The case was not found and email is not configured for that reason. |
| `SubjectNotEqualsCaseSubject_Exception` | The submitter is not the case initiator and email is not configured for that reason. |
| `CaseClosed_Exception` | The case is closed and email is not configured for that reason. |
| `TemplateNotFound_Exception` | The configured template name does not select an entry in the mail templates file. |

## Collect diagnostics safely

1. Record the time, the route, the slot and the exception name.
1. Share the failing step and the response status, not the payload.
1. If you must share a report, remove personal data, file contents and headers first.
1. See [personal data and retention](./privacy.md) before giving anyone access to the console, database or backups.
