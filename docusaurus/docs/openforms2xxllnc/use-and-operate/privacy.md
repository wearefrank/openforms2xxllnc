---
sidebar_position: 40
---

# Personal data and retention

Deleting the source object or document is not the same as erasing a submission everywhere. The integration transfers files to an existing xxllnc case. Operational stores and external systems have separate owners, copies and retention policies.

| Location | Data that can be present | Lifetime or control |
| --- | --- | --- |
| Open Forms and source APIs | Submission, case reference, authenticated subject details, attachments and result PDF. Only the notification route has a separate source object. | Without opt-in cleanup, the integration does not delete these source resources. With cleanup, it deletes source documents and, when applicable, the object after successful processing. It does not erase the Open Forms submission itself. |
| Frank database: selector queue and ErrorStore | The queued form object, including fields not required for case matching. Failed processing can leave the original payload available to support staff. | Inspect the instance's actual store expiry and database cleanup job. Recovery and expiry are separate mechanisms. |
| Frank database: downstream command queues and errors | Upload: target case details and document URLs. Mail: the filtered `uw-gegevens` field set (not just the email address), template name and case reference. Cleanup: source resource references. | Successful consumption, errors, database housekeeping and backups have different lifetimes. Do not assume a `Bv03` or source DELETE purges these stores. |
| Frank process, Ladybug and diagnostics | BSN or KvK number used in matching, case details, files and base64 SOAP content during upload. Depending on capture settings, reports, logs or heap dumps can contain these values. Ladybug exposes case-reference metadata. | Limit who can view/export reports or access logs, dumps and backups. Verify the configured report storage and rotation; hiding individual parameters does not redact an entire form or SOAP message. |
| xxllnc case / DMS | Case document, its metadata and the link to the case. | Retained under the destination's policy. The cleanup command never deletes this copy. |
| SMTP relay and recipient mailbox | Addresses, subject, rendered message and any case reference you put in the template. | Mail delivery, relay logs, mailbox retention and backups are outside Frank. Do not include BSNs, attachments or details of another person's case in rejection mail. |

## Establish the effective retention

There is **no integration-wide number of days** for these copies. Two defaults in the bundled [Frank configuration schema](https://github.com/wearefrank/openforms2xxllnc/blob/main/src/main/configurations/FrankConfig.xsd) matter when reviewing the queue database:

- `MessageStoreListener` defaults to `moveToMessageLog=true`. Successful processing normally changes a row from available (`M`) to processed (`A`); it does **not** mean the message body has disappeared. Failed entries use `E`.
- The JDBC store's `retention` attribute defaults to **30 days before eligibility for deletion** (`-1` means no expiry). This is not a guarantee that every record disappears on day 30. Check the effective expiry in the deployed store and the housekeeping job's coverage and last successful execution.

The framework database cleanup job is controlled by `cleanup.database.active` and `cleanup.database.cron`. Its settings do not govern Ladybug, container logs, backups or external systems.

1. Record the deployed image, datasource, effective store expiry, and whether database cleanup is enabled and scheduled. Check a representative expired **synthetic** entry against the next housekeeping run; do not infer deletion from a configured interval alone.
1. Record the actual report storage, log shipping/rotation, dump volumes, database backup schedule, and who can restore them. The repository adds `Case Reference` report metadata; that does not establish how long your deployment keeps reports.
1. Agree retention, access and deletion responsibilities with the owners of Open Forms, the source APIs, xxllnc and SMTP. Document how failed uploads (no cleanup) and failed cleanup commands are monitored and resolved.
1. Verify recovery with synthetic data. Keep credentials, personal identifiers, document URLs and file contents out of incident tickets and test fixtures.
