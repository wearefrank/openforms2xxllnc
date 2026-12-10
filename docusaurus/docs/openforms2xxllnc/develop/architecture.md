---
sidebar_position: 10
---

import AdapterMap from './_diagrams/adapter-map.svg';

# Architecture

## Repository layout

| Path | Contents |
| --- | --- |
| `src/main/configurations/xxllnc` | The main configuration: workflow, handlers, schedulers, subscription and helper adapters. One adapter per `Configuration_<AdapterName>.xml` file, registered in `Configuration.xml`. |
| `src/main/configurations/objects-api-server` | The Objects API create endpoint. |
| `src/main/configurations/notificaties-api-server` | The Notificaties API callback and the authorization helper for the Objects API. |
| `src/main/resources` | Shared properties (`DeploymentSpecifics.properties`), `MailTemplates.xml`, `BuildInfo.properties`, the ZGW schemas and stylesheets under `Zgw`, `Common/ReplaceXmlIllegalElementNames.js`, and the Ladybug customisation. |
| `src/main/webapp/META-INF/context.xml` | The datasource definitions. |
| `src/main/secrets` | `credentials.properties` for local development. |
| `src/test/testtool` | Larva scenarios. |
| `e2e/SoapUI` | The SoapUI end-to-end project. |
| `docker`, `docker-compose.*.yaml` | The development stack. |
| `docusaurus` | This documentation. |

## Adapter map

<AdapterMap className="waf-flow" role="img" aria-labelledby="adapter-map-title adapter-map-description" />

The workflow adapter runs inside the selector's step. Only three hand-offs are queues. Everything else is a direct call. Authorization and message-building helpers are separate adapters that other adapters call by name. The [adapter reference](../reference/adapters.md) lists all of them.

## Design notes

- **Acknowledge first, process later.** The endpoints store the submission in a message store and answer `201`. The selector processes it afterwards, so Open Forms is not kept waiting for the case system.
- **Both routes share one entry.** The notification callback fetches the object and then calls the `objects_object_create` adapter through a Java listener. A submission is therefore queued the same way on both routes.
- **One workflow, several outcomes.** `Workflow_TwoWayCommunication` decides in a fixed order: authenticated subject, case found, initiator matches, case open. The initiator check comes before the closed check so a rejection never reveals the status of another person's case.
- **Documents are uploaded one at a time.** The upload handler loops over the document URLs with `parallel="false"`. Each document is a local call to `Handler_AddDocumentToCaseCommand`.
- **Authorization headers are cached.** Each helper adapter builds the `Authorization` header for one API. The Documenten API helper caches it for 550 seconds, below the 600 seconds expiry of the JWT it creates.
- **Everything is switchable.** Adapters can be switched on or off with an `active` property in a `DeploymentSpecifics.properties` file.

## Conventions

These conventions come from the repository structure and from maintainer reviews. Follow them in new changes.

1. Each adapter lives in its own `Configuration_<AdapterName>.xml` file, registered as an entity in `Configuration.xml`.
1. Put each XML attribute on its own line, except the attributes of `Param` elements.
1. Do not build `HttpSender` URLs by hand with `concat` or `encode-for-uri`. Nested `Param` elements become query parameters and are URL-encoded automatically.
1. Put complex expressions in a dedicated XSLT file. XSLT can be unit-tested and is easier to read.
1. Do not add checks that only reproduce the error the called API already returns. Surface the API's own error instead.
1. Test with real Larva or SoapUI tests. See [Testing](./testing.md).
