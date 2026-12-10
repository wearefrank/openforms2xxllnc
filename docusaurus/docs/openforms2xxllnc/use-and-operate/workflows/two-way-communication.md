---
sidebar_position: 10
---

import Decisions from './_diagrams/two-way-decisions.svg';

# Two-way communication

This workflow lets the initiator of an existing case add documents with an Open Forms submission. It accepts a person authenticated with DigiD or an organisation authenticated with eHerkenning.

<Decisions className="waf-flow" role="img" aria-labelledby="two-way-title two-way-desc" />

The selector calls `Workflow_TwoWayCommunication` synchronously. Upload, rejection email, and optional source cleanup are **queued subflows**, not independent registration workflows. Email and upload are alternative outcomes; cleanup belongs only to the accepted branch.

## What the form must supply

The integration reads the submission from the Objects API object's `record.data`. The form sections in the example are inside its nested `data` object. See the [input contract and synthetic payload](./input.md) for field names and the differences between DigiD and eHerkenning.

| Field | What the integration uses it for |
| --- | --- |
| `gegevenstweewegcommunicatie.zaaknummer` | The number of the existing case. |
| Section starting with `uw-gegevens` | The authenticated subject's details. The integration verifies the person's BSN or the organisation's KvK number against the case initiator. |
| `attachments` and `pdf_url` | The Documenten API URLs of attachments and the Open Forms result PDF, when present. |

The Open Forms `public_reference` identifies the submission. It is used together with the target case number to identify the queued upload command; it does not identify the case to update.

## Validate the case

1. `WorkflowSelector` identifies the form by its `gegevenstweewegcommunicatie` section. It converts the JSON to XML for processing and calls `Workflow_TwoWayCommunication`.
1. The workflow selects the authenticated subject from `uw-gegevens`. It rejects a form without a supported authenticated subject.
1. It requests case details with StUF `zakLv01` through `BeantwoordVraag` and reads the `zakLa01` response.
1. It compares the authenticated subject with the case initiator before checking whether the case is closed. This order prevents a rejection email from revealing the status of another person's case.

If the case is missing, the initiator does not match, or the case is closed, the workflow stops without adding documents. Depending on the [reason-specific switches and email templates](../../deploy-and-configure/rejection-email.mdx), the integration either queues a rejection email or raises an error.

## Add documents to the case

1. The workflow queues an `AddDocumentsToCaseCommand` containing the case details and source document URLs. `Handler_AddDocumentsToCaseCommand` processes the URLs one at a time.
1. For each document, the integration fetches its metadata and downloads the file from the Documenten API.
1. It requests a document identifier with StUF `genereerDocumentIdentificatie_Di02` through `VrijeBerichten`.
1. It sends an `edcLk01` message (`voegZaakdocumentToe_Lk01`) through `OntvangAsynchroon`, with the document identifier, case reference, metadata and base64-encoded file. A StUF `Bv03` response acknowledges the upload.

The per-document handler is a local call within the queued upload command, not a separately retriable queue per file. In release 1.2.10 the handler unwraps the xxllnc response without checking that it is a `Bv03` acknowledgement, and application faults are returned as ordinary responses. An error response from xxllnc therefore does not necessarily fail the message. The cleanup change ([#144](https://github.com/wearefrank/openforms2xxllnc/pull/144)) adds that check. Until then, verify uploads on the case itself. If an upload fails after earlier files succeeded, read the [recovery guidance](../operate.md#retry-or-replay-a-failed-message) before retrying. [Source cleanup](./source-cleanup.md) only runs after successful processing and never removes the xxllnc case documents.
