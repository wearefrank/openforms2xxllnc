---
sidebar_position: 10
---

import SubmissionFlow from './_diagrams/submission-flow.svg';

# Submission processing

Both registration routes feed the same two-way communication workflow. The integration retrieves the existing case, checks that the authenticated submitter is its initiator, and adds the form's result PDF and attachments to that case if it is open.

## From submission to case

<SubmissionFlow className="waf-flow" role="img" aria-labelledby="submission-flow-title submission-flow-description" />

There is **one business workflow**: [two-way communication](./two-way-communication.md). Start there for its decisions and queue boundaries. The [input contract](./input.md) shows the object the workflow expects.

| Queued work | When and why |
| --- | --- |
| Document upload | An authenticated initiator submits documents for an open case. The upload receiver processes the list sequentially. See the [StUF services and document mapping](../../deploy-and-configure/connections.md). |
| [Rejection email](../../deploy-and-configure/rejection-email.mdx) | A known functional rejection is configured to notify the submitter instead of raising an exception. |
| [Source cleanup](./source-cleanup.md) | An accepted submission has finished, and cleanup is enabled. Retrying this subflow must not repeat the upload. |
