---
sidebar_position: 20
---

# Openforms2xxllnc

Openforms2xxllnc adds the result PDF and attachments of an [Open Forms](https://github.com/open-formulieren/open-forms) submission to an **existing xxllnc case** through StUF/ZDS. It does not create cases and does not process payments. The submitter must be authenticated with DigiD (person) or eHerkenning (organisation) and must be the initiator of the case.

The integration is a [Frank!Framework](https://frankframework.org/) configuration. It is delivered as a Docker image and can run as an application of its own or as one of several integrations on a shared Frank!Framework platform.

:::info[Documented version]
These pages describe release 1.2.10 plus the source cleanup change from [pull request #144](https://github.com/wearefrank/openforms2xxllnc/pull/144), which is not released yet. Pages and sections that depend on that change say so. See [Releases](./releases/index.md).
:::

## Connected systems

| System | Role | Direction |
| --- | --- | --- |
| Open Forms | Collects the submission from the authenticated initiator, stores the files in the Documenten API and registers the submission through an Objects API. | Source |
| Objects API | Holds the submission object. In the [direct setup](./deploy-and-configure/registration.mdx), the integration itself plays this role. | Source |
| Notificaties API | Tells the integration that an object was created, in the notification setup. | Source |
| Documenten API | Holds the result PDF and the attachments. The integration reads them. | Read |
| xxllnc ZS/DMS | Holds the case. The integration looks up the case and adds documents through three StUF services. | Read and write |
| SMTP relay | Optional. Sends [rejection emails](./deploy-and-configure/rejection-email.mdx) to the submitter. | Write |
| Database | Holds the message queues and failed messages. | Internal |

The [registration guide](./deploy-and-configure/registration.mdx) draws both setups. The [workflow pages](./use-and-operate/workflows/index.md) show what happens to a submission.

## What the integration supports

- One workflow: [two-way communication](./use-and-operate/workflows/two-way-communication.md). A submission without a `gegevenstweewegcommunicatie` section is rejected with an error. See [Submission object and form fields](./use-and-operate/workflows/input.md).
- Two ways to receive submissions, selected by how Open Forms registers them.
- Optional rejection emails to the submitter, with configurable templates.
- Optional automatic retries and a scheduled pause of the submission receiver.

## How this documentation is organised

This documentation follows the standard layout used for WeAreFrank! components. The same sections appear for every component, so you can find the same kind of information in the same place.

| If you want to... | Go to |
| --- | --- |
| Install the integration and connect it to other systems | [Deploy and configure](./deploy-and-configure/index.md) |
| Understand what it does, run it day to day or fix a failed submission | [Use and operate](./use-and-operate/index.md) |
| Change, test or release the integration, or reuse it in another repository | [Develop](./develop/index.md) |
| Look up a property, endpoint or adapter | [Reference](./reference/index.md) |
| Find out what changed between versions | [Releases](./releases/index.md) |
