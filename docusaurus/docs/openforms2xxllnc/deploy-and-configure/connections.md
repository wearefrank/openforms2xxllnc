---
sidebar_position: 40
---

# Connections and StUF messages

Use this page when configuring credentials, firewall rules or a service mock. Paths below describe the **caller and destination**; a reverse proxy may add a prefix. A resource URL from a submission or notification must resolve **from the integration**, not just from the submitter's browser.

| Caller → destination | Call | Purpose |
| --- | --- | --- |
| Integration → Notificaties API | `POST` to `root-url` + `abonnement` | Register the `objecten` subscription with the callback URL, callback authorization and optional `objectType` filter. A one-time manual step: [create the subscription](./registration.mdx#create-the-notificaties-api-subscription). |
| Integration → Objects API | `GET resourceUrl` | On a create notification, fetch the object. No fetch or source-object DELETE on the direct route. |
| Integration → xxllnc `BeantwoordVraag` | `geefZaakdetails_Lv01` (`zakLv01` → `zakLa01`) | Find a case by the submitted case number. Read its initiator, end date and the case/type details needed to attach a document. |
| Integration → Documenten API | `GET` each document URL, then `GET` its `inhoud` URL | Retrieve metadata first, then the binary content. The attachment and result PDF follow the same path. |
| Integration → xxllnc `VrijeBerichten` | `genereerDocumentIdentificatie_Di02` → `Du02` | Obtain a **new destination identifier** for one document; it is not the source document UUID. |
| Integration → xxllnc `OntvangAsynchroon` | `voegZaakdocumentToe_Lk01` (`edcLk01` → `Bv03`) | Add the document content and metadata with an `isRelevantVoor` relation to the existing case. |
| Integration → SMTP relay | Send email | Only the configured functional [rejection branches](./rejection-email.mdx). |
| Integration → source APIs | `DELETE` document resource(s), then source object if present | [Opt-in cleanup](../use-and-operate/workflows/source-cleanup.md). Never deletes from xxllnc. |

## Connection properties

Use the prefix `openforms2xxllnc.connections.` for these groups. These are **application defaults** from [the runtime properties](https://github.com/wearefrank/openforms2xxllnc/blob/main/src/main/resources/DeploymentSpecifics.properties), not recommended production settings. Helm may override them.

| Group | Settings to configure | Default alias / auth |
| --- | --- | --- |
| `beantwoord-vraag`, `vrije-berichten`, `ontvang-asynchroon` | `.endpoint`, `.timeout` (60000 ms), `.auth-alias` | `zaakdms-api` for all three. The SOAP senders in this integration use `x-opentunnel-api-key` even though `.auth-header-name` is listed in the properties. |
| `notificaties-api` | `.root-url` (include trailing slash), `.timeout` (60000 ms), `.auth-type`, `.auth-alias` | `notificaties-api`, `jwt` for creating the subscription. |
| `notificaties-api.subscription` | `.callback`, `.auth-alias`, `.filters.object-type` | `forms-object-callback` supplies the exact incoming `Authorization` header value. This is **not** the credential for calling the Notificaties API. |
| `objects-api` | `.auth-type`, `.auth-alias`; `.timeout` is declared as 60000 ms | `objects-api`, `value`. The notification supplies the read URL. |
| `documenten-api` | `.auth-type`, `.auth-alias`; `.timeout` is declared as 20000 ms | `documenten-api`, `jwt`. Open Forms supplies the document URLs. |
| `noreply-smtp` | `.enabled`, `.host`, `.port` (587), `.use-ssl` (false), `.timeout` (60000 ms), `.auth-alias`, `.default-from-name`, `.default-from-address`, `.signature-from-name` | `noreply-smtp`; disabled. See [rejection emails](./rejection-email.mdx). |

The Objects and Documenten API **read** senders do not explicitly bind the declared `.timeout` settings. Do not assume changing either one changes those reads without verifying your runtime. For outbound API authentication, `jwt` signs a bearer token using the alias, `basic` uses its username/password, and `value` sends the password field as the complete authorization header. Restrict credentials to the object/document types used here.

## StUF envelope and document metadata

Configure `openforms2xxllnc.workflows.stuurgegevens.zender.organisatie`, `.zender.applicatie`, `.ontvanger.organisatie` and `.ontvanger.applicatie` under the same `stuurgegevens` prefix. The application defaults are `1900` / the instance name for the sender and `1900` / `zs-dms` for the receiver. Confirm the identifiers with the case-system operator.

`openforms2xxllnc.workflows.object.dct.omschrijving` sets the document type description (default `Bijlage webformulier`). The [document mapping](https://github.com/wearefrank/openforms2xxllnc/blob/main/src/main/configurations/xxllnc/Common/xsl/CreateObjectLk01.xslt) supplies the generated identifier, title, author, language, version and creation date. It includes optional fields such as description, format, confidentiality and status when present. Dates use `YYYYMMDD`; the file is base64-encoded in `inhoud`, with `bestandsnaam` or the fallback `no-name-provided`. This is a StUF upload, not a separate MTOM transfer.
