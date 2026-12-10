---
sidebar_position: 10
---

# Properties

The defaults come from `src/main/resources/DeploymentSpecifics.properties` and the `DeploymentSpecifics.properties` files in the configurations. Values here are **application defaults**. Many are development examples, such as the mock endpoints. The Helm chart sets its own values. Check the rendered ConfigMap of your deployment.

## General

| Property | Default | Meaning |
| --- | --- | --- |
| `instance.name` | `Openforms2xxllnc` | Name of the instance. Prefix of the queue slots and default StUF sender application. |
| `configurations.names` | `xxllnc,objects-api-server,notificaties-api-server` | The configurations to load. |
| `configurations.<name>.classLoaderType` | `DirectoryClassLoader` | Class loader per configuration. The development Compose file uses `ScanningDirectoryClassLoader`. |
| `jdbc.datasource.default` | `jdbc/openforms2xxllnc` (set in `.env`) | The datasource to use. |
| `jdbc.migrator.active` | `true` | Frank!Framework database migrator. |
| `manageDatabase.active` | `false` | Frank!Framework database management. |
| `application.security.jwt.allowWeakSecrets` | `true` | Allows weak secrets for JWT signing. Review it for production. |
| `soap.bus.org.apache.cxf.stax.maxTextLength` | `1000000000` | Maximum text length in SOAP messages, so large base64 documents fit. |
| `streaming.auto` | `false` | Output streaming. |
| `ibistesttool.custom` | `Custom` | Selects the Ladybug customisation. |
| `ladybug.jdbc.datasource` | empty | Ladybug datasource. |

## Workflow

Prefix: `openforms2xxllnc.workflows.`

| Property | Default | Meaning |
| --- | --- | --- |
| `stuurgegevens.zender.organisatie` | `1900` | StUF sender organisation. |
| `stuurgegevens.zender.applicatie` | `${instance.name}` | StUF sender application. |
| `stuurgegevens.ontvanger.organisatie` | `1900` | StUF receiver organisation. |
| `stuurgegevens.ontvanger.applicatie` | `zs-dms` | StUF receiver application. |
| `object.dct.omschrijving` | `Bijlage webformulier` | Document type description of the added documents. |
| `on-error-actions.on-case-not-found.send-mail` | `false` | Send an email when the case is not found. |
| `on-error-actions.on-case-not-found.template-name` | empty | Template for that email. |
| `on-error-actions.on-subject-not-equals-case-subject.send-mail` | `false` | Send an email when the submitter is not the initiator. |
| `on-error-actions.on-subject-not-equals-case-subject.template-name` | empty | Template for that email. |
| `on-error-actions.on-case-closed.send-mail` | `false` | Send an email when the case is closed. |
| `on-error-actions.on-case-closed.template-name` | empty | Template for that email. |

## Automatic retries

Prefix: `openforms2xxllnc.workflows.auto-retries.`. See [Automatic ErrorStore retries](../deploy-and-configure/automatic-errorstore-retries.md).

| Property | Default |
| --- | --- |
| `enabled` | `false` |
| `cron-expression` | `0 0/30 * * * ?` |
| `max-retries` | `5` |
| `workflow-selector.enabled`, `.cron-expression`, `.max-retries` | Follow the global value. |
| `add-documents-to-case.enabled`, `.cron-expression`, `.max-retries` | Follow the global value. |
| `send-no-reply-user-email.enabled`, `.cron-expression`, `.max-retries` | Follow the global value. |
| `cleanup-submission.enabled`, `.cron-expression`, `.max-retries` | Follow the global value. Part of the unreleased cleanup change ([#144](https://github.com/wearefrank/openforms2xxllnc/pull/144)). |

## Scheduled start and stop

Prefix: `openforms2xxllnc.workflows.`. See [Scheduled start and stop](../deploy-and-configure/scheduled-start-stop-receiver.md).

| Property | Default |
| --- | --- |
| `scheduled-start-receiver.workflow-selector.enabled` | `false` |
| `scheduled-start-receiver.workflow-selector.cron-expression` | `0 * 5 * * ?` |
| `scheduled-stop-receiver.workflow-selector.enabled` | `false` |
| `scheduled-stop-receiver.workflow-selector.cron-expression` | `0 * 0 * * ?` |

The default expressions run every minute during hour 5 and hour 0, not once. Set an exact time if you want one run.

## Connections

Prefix: `openforms2xxllnc.connections.`. See [Connections and StUF messages](../deploy-and-configure/connections.md).

| Property | Default |
| --- | --- |
| `beantwoord-vraag.endpoint` | `http://host.docker.internal:8098/mock/services/translate/generic/zds/BeantwoordVraag` |
| `beantwoord-vraag.timeout` | `60000` |
| `beantwoord-vraag.auth-alias` | `zaakdms-api` |
| `ontvang-asynchroon.endpoint` | `http://host.docker.internal:8099/mock/services/translate/generic/zds/OntvangAsynchroon` |
| `ontvang-asynchroon.timeout` | `60000` |
| `ontvang-asynchroon.auth-alias` | `zaakdms-api` |
| `vrije-berichten.endpoint` | `http://host.docker.internal:8097/mock/services/translate/generic/zds/VrijBericht` |
| `vrije-berichten.timeout` | `60000` |
| `vrije-berichten.auth-alias` | `zaakdms-api` |
| `*.auth-header-name` (the three StUF connections) | `Authorization`. Defined, but the current adapters send the header `x-opentunnel-api-key`. |
| `notificaties-api.root-url` | `http://host.docker.internal:9005/api/v1/` |
| `notificaties-api.timeout` | `60000` |
| `notificaties-api.auth-type` | `jwt` |
| `notificaties-api.auth-alias` | `notificaties-api` |
| `notificaties-api.subscription.callback` | `http://host.docker.internal:9000/notificaties/api/v1/notificaties` |
| `notificaties-api.subscription.auth-alias` | `forms-object-callback` |
| `notificaties-api.subscription.filters.object-type` | `https://objecttypes-api/api/v2/objecttypes/uuid` |
| `documenten-api.timeout` | `20000` |
| `documenten-api.auth-type` | `jwt` |
| `documenten-api.auth-alias` | `documenten-api` |
| `objects-api.timeout` | `60000` |
| `objects-api.auth-type` | `value` |
| `objects-api.auth-alias` | `objects-api` |
| `noreply-smtp.enabled` | `false` |
| `noreply-smtp.host` | `http://localhost/` |
| `noreply-smtp.port` | `587` |
| `noreply-smtp.use-ssl` | `false` |
| `noreply-smtp.timeout` | `60000` |
| `noreply-smtp.auth-alias` | `noreply-smtp` |
| `noreply-smtp.default-from-name` | `Gemeente X` |
| `noreply-smtp.default-from-address` | `no-reply@gemeente-x.local` |
| `noreply-smtp.signature-from-name` | The value of `default-from-name`. |

Supported `auth-type` values are `jwt`, `basic` and `value`.

## Mail templates

| Property | Default |
| --- | --- |
| `openforms2xxllnc.mail-templates.templates-file` | `MailTemplates.xml` |

## Adapter switches

All default to `true`, except `Handler_SendNoReplyUserEmailCommand.Active`, which follows `openforms2xxllnc.connections.noreply-smtp.enabled`.

| Configuration | Properties |
| --- | --- |
| `xxllnc` | `WorkflowSelector.Active`, `Workflow_TwoWayCommunication.Active`, `Handler_AddDocumentsToCaseCommand.Active`, `Handler_AddDocumentToCaseCommand.Active`, `Handler_SendNoReplyUserEmailCommand.Active`, `GenerateAuthorizationHeaderForDocumentenApi.Active`, `GenerateAuthorizationHeaderForNotificatiesApi.Active`, `Notificaties_Subscribe.Active`, `WrapZakLv01Request.Active`, `WrapEdcLk01Request.Active`, `WrapGenereerDocumentIdentificatie_Di02Request.Active`, `ConvertISO639Taal.Active`, `ImportFromLocalFS.Active` |
| `objects-api-server` | `objects_object_create.active` |
| `notificaties-api-server` | `notificaties_notificaties_create.active`, `GenerateAuthorizationHeaderForObjectsApi.active` |

Do not set `objects_object_create.active` to `false` on the notification route. The callback uses that adapter to queue the submission.
