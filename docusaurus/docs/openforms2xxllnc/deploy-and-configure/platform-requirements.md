---
sidebar_position: 10
---

# Platform requirements

This page lists what Openforms2xxllnc needs from the Frank!Framework platform it runs on. It states **what** the integration requires, not **how** to set it up. Topics that apply to every Frank!Framework application, such as configuring a datasource, securing endpoints, authenticating to the Frank!Console or providing certificates, are covered by the [Frank!Manual](https://frank-manual.readthedocs.io/en/latest/) and [Frank!Doc](https://frankdoc.frankframework.org/#/All).

The requirements are the same whether the integration runs as the only application in an image or next to other integrations on a shared platform. In a shared platform, the platform must meet the combined requirements of all integrations.

## Runtime

| Requirement | Value |
| --- | --- |
| Frank!Framework | The image is built `FROM frankframework/frankframework` with the version in `FF_VERSION`. At this release it is `9.1.1-20251108.110041` (Dockerfile and `frank-runner.properties`). The repository declares no minimum version. Run the end-to-end tests before using another version. |
| Transaction manager | `application.server.type.custom` is `NARAYANA` in the image. The queue receivers are transacted, so the platform needs a working transaction manager. |
| Time zone | The image sets `TZ=Europe/Amsterdam`. The Helm chart `timeZone` value defaults to `Etc/UTC`. Choose deliberately: it affects log timestamps and the schedules in [retries](./automatic-errorstore-retries.md) and [scheduled pause](./scheduled-start-stop-receiver.md). |

## Configurations to load

The integration consists of three Frank configurations, listed in `configurations.names`. Each uses the `DirectoryClassLoader`.

| Configuration | Needed for | Contains |
| --- | --- | --- |
| `xxllnc` | Always | The workflow, the upload and email handlers, the schedulers and the subscription adapter. |
| `objects-api-server` | Always | The Objects API create endpoint. It is the queue entry for both routes, because the notification callback calls it internally. |
| `notificaties-api-server` | Notification route only | The Notificaties API callback endpoint. |

## Database

| Requirement | Value |
| --- | --- |
| Datasource | `jdbc/openforms2xxllnc` (embedded H2 file at `/opt/frank/h2/openforms2xxllnc`) or `jdbc/openforms2xxllnc-postgresql` (XA-capable PostgreSQL driver), both defined in `src/main/webapp/META-INF/context.xml`. Select with `jdbc.datasource.default`. The embedded H2 database belongs to one instance and cannot be shared between replicas. |
| PostgreSQL settings | `jdbc.hostname`, `jdbc.port` (default `5432`), `jdbc.database`, `jdbc.tcpKeepAlive` (default `true`), `jdbc.adittionalUrlParameters` (spelled like this in the file) and the credentials `jdbc/username` and `jdbc/password`. |
| Tables | `IBISSTORE` holds queued, processed and failed messages. `IBISLOCK` holds the scheduler locks. The Ladybug table `LADYBUG` gets an extra `CASEREFERENCE` column from `ladybug/DatabaseChangelog_Custom.xml`. |
| Schema | The shipped properties set `jdbc.migrator.active` to `true` and `manageDatabase.active` to `false`. Check on first start that the Frank!Framework tables exist. |

The database contains personal data. See [personal data and retention](../use-and-operate/privacy.md) before choosing backup and access rules.

## Queues

The integration does not use a message broker. Its queues are database-backed message stores in `IBISSTORE`, one per slot. The slot names start with `instance.name`.

| Slot | Written by | Read by |
| --- | --- | --- |
| `<instance>/WorkflowSelector` | The Objects API create adapter | `WorkflowSelector` |
| `<instance>/AddDocumentsToCaseCommand` | The two-way communication workflow | `Handler_AddDocumentsToCaseCommand` |
| `<instance>/SendNoReplyUserEmailCommand` | The two-way communication workflow | `Handler_SendNoReplyUserEmailCommand`, only when SMTP is enabled |

## Credential aliases

The Docker image reads credentials from `/opt/frank/secrets/credentials.properties` (`PropertyFileCredentialFactory`). Each alias has `<alias>/username` and `<alias>/password` entries. The alias names below are the defaults; each can be changed in the [connection properties](./connections.md).

| Alias | Used for | Permissions the account needs |
| --- | --- | --- |
| `zaakdms-api` | The three xxllnc StUF services. The password is sent in the `x-opentunnel-api-key` header. | Call `BeantwoordVraag`, `VrijeBerichten` and `OntvangAsynchroon`, and add documents to cases. |
| `documenten-api` | Reading documents (`jwt` by default). | Read metadata and content of the documents Open Forms stores. With [source cleanup](../use-and-operate/workflows/source-cleanup.md): delete those documents. |
| `objects-api` | Fetching the submission object, notification route only (`value` by default). | Read the Open Forms object type. With cleanup: delete objects of that type. |
| `notificaties-api` | Creating the subscription (`jwt` by default). | Create a subscription. |
| `forms-object-callback` | Authenticating the Notificaties API when it calls the integration. | Not an account in another system. The password is the exact `Authorization` header value the Notificaties API must send. |
| `noreply-smtp` | Sending [rejection emails](./rejection-email.mdx). | Send mail through the relay. |

Limit every account to the object and document types used by this integration.

## Endpoints the integration offers

The integration has two HTTP listeners and no `/services` (SOAP) listeners. Both are Frank!Framework API listeners, so a direct call to the application includes the `/api` prefix.

| Endpoint | Called by | Protection built in | The platform must |
| --- | --- | --- | --- |
| `POST /objects/api/v2/objects` | Open Forms in the direct route. In the notification route the integration calls it internally. | None. Any caller that can reach it can queue a submission. | Restrict it to Open Forms (network policy, mutual TLS or an authenticating gateway). In the notification route, do not expose it externally: the adapter cannot be deactivated because the callback uses it. |
| `POST /notificaties/api/v1/notificaties` | The Notificaties API | The `Authorization` header must equal the password of `forms-object-callback`. A missing header gives `403`, a different value `401`. | Expose it only to the Notificaties API, over TLS. |

The full response codes are in [Interfaces](../reference/interfaces.md).

## Outbound connectivity

The integration calls the Documenten API, the Objects API (notification route), the Notificaties API (subscription only), the three xxllnc StUF services and, optionally, an SMTP relay. [Connections and StUF messages](./connections.md) lists the calls. If these services use certificates from a private authority, the platform must trust them.

## Console and diagnostics

The Frank!Console, the health endpoint `/iaf/api/server/health` and Ladybug are platform features. The Docker image and the Helm probes use the health endpoint. Console users can read and resend queued messages, which contain personal data, so restrict console access accordingly.

## Files the platform provides

| Path in the container | Purpose |
| --- | --- |
| `/opt/frank/secrets/credentials.properties` | Credentials for the aliases above. |
| `/usr/local/tomcat/conf/Catalina/localhost/ROOT.xml` | Datasource definitions. The Docker image copies `context.xml`; the Helm chart generates it when `connections.create` is true. |
| `/opt/frank/resources/MailTemplates.xml` | Optional. Replaces the bundled [mail templates](./rejection-email.mdx). |
