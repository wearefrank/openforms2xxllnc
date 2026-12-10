---
sidebar_position: 20
---

# Use and operate

These pages explain what the integration does for a submitter, how to run it day to day, and how to recover when a submission does not end up on the case.

| Page | Read it to... |
| --- | --- |
| [Submission processing](./workflows/index.md) | See the end-to-end flow, the queue boundaries and the subflows. |
| [Operate the integration](./operate.md) | Know what to watch, retry or replay a failed message, pause the receiver and rotate credentials. |
| [Troubleshooting](./troubleshooting.md) | Go from a symptom to the failing step. |
| [Personal data and retention](./privacy.md) | Find where personal data is stored and what controls its lifetime. |

## What the submitter experiences

1. The submitter completes a form in Open Forms and authenticates with DigiD or eHerkenning. The form asks for the number of an existing case and optionally attachments.
1. The submitter sees the Open Forms confirmation as soon as Open Forms has registered the submission. That does **not** mean the documents are on the case: processing is asynchronous.
1. If the case exists, belongs to the submitter and is open, the documents appear on the case in xxllnc.
1. Otherwise the submitter receives a rejection email, if you configured one for that reason. If not, the submission fails with an error that an operator must resolve. See [rejection emails](../deploy-and-configure/rejection-email.mdx).
