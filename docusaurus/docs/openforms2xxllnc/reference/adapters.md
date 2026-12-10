---
sidebar_position: 20
---

# Adapters

Each adapter is defined in its own file in `src/main/configurations/<configuration>`. The `active` property switches it on or off. See [Adapter switches](./properties.md#adapter-switches).

## Entry points

| Configuration | Adapter | Triggered by | What it does |
| --- | --- | --- | --- |
| `objects-api-server` | `objects_object_create` | `POST /objects/api/v2/objects`, or a Java listener call | Stores the request body in the slot `<instance>/WorkflowSelector`, unless a message with the same ID is already stored, and returns `201`. |
| `notificaties-api-server` | `notificaties_notificaties_create` | `POST /notificaties/api/v1/notificaties` | Checks the `Authorization` header, acknowledges `test` notifications, fetches the object from `resourceUrl`, then calls `objects_object_create` with the object UUID as correlation ID. |

## Workflow and handlers

| Adapter | Triggered by | What it does |
| --- | --- | --- |
| `WorkflowSelector` | Queue slot `<instance>/WorkflowSelector`, every 5 seconds | Renames illegal JSON keys, converts the JSON to XML, unwraps the Objects API envelope, selects the workflow by the `gegevenstweewegcommunicatie` section and runs it. A submission without that section ends in `NotImplemented_Exception`. |
| `Workflow_TwoWayCommunication` | Java listener, called by `WorkflowSelector` | Validates the subject and the case, and queues either the upload command or a rejection email. |
| `Handler_AddDocumentsToCaseCommand` | Queue slot `<instance>/AddDocumentsToCaseCommand`, every 5 seconds | Calls `Handler_AddDocumentToCaseCommand` for each document URL, one at a time. |
| `Handler_AddDocumentToCaseCommand` | Java listener, called per document | Fetches the document metadata and content, requests a document identifier and uploads the document to xxllnc. |
| `Handler_SendNoReplyUserEmailCommand` | Queue slot `<instance>/SendNoReplyUserEmailCommand`, every 5 seconds | Substitutes the template variables, selects the template, builds the message and sends it by SMTP. |

## Helpers

| Adapter | Used by | What it does |
| --- | --- | --- |
| `GenerateAuthorizationHeaderForDocumentenApi` | `Handler_AddDocumentToCaseCommand` | Builds the `Authorization` header for the Documenten API (`jwt`, `basic` or `value`). Cached for 550 seconds. |
| `GenerateAuthorizationHeaderForObjectsApi` | `notificaties_notificaties_create` | Builds the `Authorization` header for the Objects API. |
| `GenerateAuthorizationHeaderForNotificatiesApi` | `Notificaties_Subscribe` | Builds the `Authorization` header for the Notificaties API. |
| `Notificaties_Subscribe` | Nothing. Run it by hand once per environment from **Testing > Test a PipeLine**. See [Create the Notificaties API subscription](../deploy-and-configure/registration.mdx#create-the-notificaties-api-subscription). | Creates the Notificaties API subscription for the `objecten` channel. It cannot update or delete one. |
| `WrapZakLv01Request` | `Workflow_TwoWayCommunication` | Builds the StUF `zakLv01` request, including the `stuurgegevens`. |
| `WrapGenereerDocumentIdentificatie_Di02Request` | `Handler_AddDocumentToCaseCommand` | Builds the `genereerDocumentIdentificatie_Di02` request. |
| `WrapEdcLk01Request` | `Handler_AddDocumentToCaseCommand` | Builds the document message sent to `OntvangAsynchroon`. |
| `ConvertISO639Taal` | Nothing in the workflow | Converts ISO 639 language codes with `ISO639.xml`. |
| `ImportFromLocalFS` | `ConvertISO639Taal` | Reads the ISO 639 file. |

## Schedulers

| Adapter or job | What it does |
| --- | --- |
| `AutoRetry_WorkflowSelector`, `AutoRetry_AddDocumentsToCase`, `AutoRetry_SendNoReplyUserEmail` and their `_Job` jobs | Move failed messages of their slot back to the queue. See [Automatic ErrorStore retries](../deploy-and-configure/automatic-errorstore-retries.md). |
| `StopReceiver_WorkflowSelector_Job`, `StartReceiver_WorkflowSelector_Job` | Stop and start the `WorkflowSelector` receiver on a schedule. |

:::note[Leftover retry adapter]
`AutoRetry_UpdatePaymentCommand` and its job refer to the slot `UpdatePaymentCommand` and to `openforms2xxllnc.workflows.update-payment-command.auto-retries.*` properties. This integration does not write to that slot and does not define those properties. Ignore it.
:::
