---
sidebar_position: 30
---

# Interfaces

## Offered endpoints

Both are Frank!Framework API listeners. Behind the provided reverse proxy the path is as shown. Direct calls include the `/api` prefix.

| Endpoint | Request | Response |
| --- | --- | --- |
| `POST /objects/api/v2/objects` | A JSON Objects API object. The `Host` and `X-Forwarded-Proto` headers are read. | `201` when the submission is stored. `500` when storing fails. The adapter also declares `400`, `401`, `403`, `406`, `409`, `410`, `412`, `415` and `429` for compatibility with the Objects API contract, but its own pipeline only produces `201` or `500`. |
| `POST /notificaties/api/v1/notificaties` | A JSON notification with `kanaal` and `resourceUrl`. The `Authorization` and `API-version` headers are read. | `201` when the notification is a test, or the object was fetched and queued. `403` when the `Authorization` header is missing. `401` when it does not match. `500` when fetching or queueing fails. |

## Calls made by the integration

| Destination | Call | Headers and authentication | Adapter |
| --- | --- | --- | --- |
| Objects API | `GET` the `resourceUrl` of the notification | `Authorization` from the `objects-api` alias, `Accept-Crs: EPSG:4326` | `notificaties_notificaties_create` |
| Documenten API | `GET` the document URL, then `GET` its `inhoud` URL | `Authorization` from the `documenten-api` alias, `Accept-Crs: EPSG:4326` | `Handler_AddDocumentToCaseCommand` |
| Notificaties API | `POST` `<root-url>abonnement`, JSON, retried up to 5 times | `Authorization` from the `notificaties-api` alias, `Accept: application/json` | `Notificaties_Subscribe` |
| xxllnc `BeantwoordVraag` | StUF `geefZaakdetails_Lv01` | `x-opentunnel-api-key` from `zaakdms-api`. SOAP action `http://www.egem.nl/StUF/sector/zkn/0310/geefZaakdetails_Lv01`. | `Workflow_TwoWayCommunication` |
| xxllnc `VrijeBerichten` | StUF `genereerDocumentIdentificatie_Di02` | As above. SOAP action `.../genereerDocumentIdentificatie_Di02`. | `Handler_AddDocumentToCaseCommand` |
| xxllnc `OntvangAsynchroon` | StUF `voegZaakdocumentToe_Lk01` | As above. SOAP action `.../voegZaakdocumentToe_Lk01`. | `Handler_AddDocumentToCaseCommand` |
| SMTP relay | Send mail | The `noreply-smtp` alias | `Handler_SendNoReplyUserEmailCommand` |

The StUF calls use StUF 0301 and the ZKN 0310 sector model. They are sent as plain XML, not as SOAP envelopes (`soap="false"`), and are not parsed for application faults (`throwApplicationFaults="false"`).

## StUF fields read from the case

The case lookup response (`zakLa01`) must contain:

| Field | Used for |
| --- | --- |
| `antwoord/object/*` | Whether the case exists. An empty object means not found. |
| `antwoord/object/heeftAlsInitiator/gerelateerde/natuurlijkPersoon/inp.bsn` | The initiator's BSN, compared with the person's BSN. |
| `antwoord/object/heeftAlsInitiator/extraElementen/extraElement[@naam='kvkNummer']` | The initiator's KvK number, compared with the organisation's KvK number. |
| `antwoord/object/einddatum` | Whether the case is closed. A non-empty value means closed. |
| `antwoord/object/omschrijving` | The case description in the document message. |
| `antwoord/object/isVan/gerelateerde/omschrijving` and `.../code` | The case type description and code in the document message. |

The document message and the metadata it carries are described in [Connections and StUF messages](../deploy-and-configure/connections.md#stuf-envelope-and-document-metadata).
