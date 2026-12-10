---
sidebar_position: 50
---

# Use as a component

Another repository, such as a platform or application repository, can include the Openforms2xxllnc configurations. This page states what that repository has to provide. This repository contains no automated assembly. Treat the lists below as a checklist.

## What you get

- The Docker image `wearefrank/openforms2xxllnc`, with the configurations already installed.
- The three configurations in `src/main/configurations`: `xxllnc`, `objects-api-server` and `notificaties-api-server`. See [platform requirements](../deploy-and-configure/platform-requirements.md#configurations-to-load) for which ones each route needs.
- A configuration-only `.jar` is listed as a deliverable in CONTRIBUTING for use in `het-integratie-platform`. GitHub releases up to `v1.2.10` do not carry it, so confirm with the maintainers where your pipeline obtains it.

## What the configurations depend on

The configurations use files outside their own folders. If you copy only `src/main/configurations`, also provide:

| File | Why it is needed |
| --- | --- |
| `src/main/resources/DeploymentSpecifics.properties` | The defaults of all `openforms2xxllnc.*` properties. Provide the properties your route needs in the including repository. See [Properties](../reference/properties.md). |
| `src/main/resources/MailTemplates.xml` | The mail templates, if you enable rejection emails. |
| `src/main/resources/Common/ReplaceXmlIllegalElementNames.js` | Used by `WorkflowSelector` to rename illegal keys. |
| `src/main/resources/Zgw/Notificaties/Model/CreateSubscription.xsl` and `PostAbonnement.xsd` | Used by `Notificaties_Subscribe`. |
| `src/main/resources/springIbisTestToolCustom.xml` and `ladybug/DatabaseChangelog_Custom.xml` | Optional. Add the **Case Reference** column to Ladybug reports. |
| Datasource and credentials | See [platform requirements](../deploy-and-configure/platform-requirements.md). |

## Settings you must make deliberately

- **StUF sender.** `openforms2xxllnc.workflows.stuurgegevens.zender.applicatie` defaults to `instance.name`. In a shared platform, the instance name is the platform's, so set the sender explicitly.
- **Queue slots.** The slot names start with `instance.name`, so they change with it.
- **Name clashes.** Java listener names such as `WorkflowSelector`, `objects_object_create` and `GenerateAuthorizationHeaderForDocumentenApi` are global within a Frank!Framework application. Make sure no other configuration you load defines a listener with the same name.
- **Endpoint exposure.** Apply the [endpoint protection](../deploy-and-configure/platform-requirements.md#endpoints-the-integration-offers) in the including repository's gateway.

## Documentation

The documentation for this component lives in this repository, in `docusaurus/docs/openforms2xxllnc`, and follows the standard component layout. An including repository should document only how it binds the component, for example which datasource and aliases it provides, and link to these pages instead of copying them.
