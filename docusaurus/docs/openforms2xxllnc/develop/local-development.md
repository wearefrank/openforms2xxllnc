---
sidebar_position: 20
---

# Local development

## Run the integration

You need Docker and a checkout of the repository. The Compose files are combined with `-f` arguments. Start with the development file. Run it from the repository root:

```bash
docker compose -f ./docker-compose.frank.dev.yaml up --watch --build --force-recreate
```

`--watch` syncs changes in `src/main/configurations`, `src/main/resources` and the secrets folder into the running container. A change to `DeploymentSpecifics.properties`, the secrets or some Ladybug files also restarts the application. The development file loads each configuration with the `ScanningDirectoryClassLoader`.

| URL | What you reach |
| --- | --- |
| `http://localhost:8080/` | The Frank!Console of the integration. |
| `http://localhost:9000/` | The Nginx reverse proxy. `/` forwards to the `/api/` listeners of the integration. `/frank/` forwards to the Frank!Console. |

## Add optional parts

Add these override files to the same command.

| File | Adds |
| --- | --- |
| `docker-compose.frank.postgres.yaml` | PostgreSQL instead of the embedded H2 database, and the matching datasource selection. Add `--profile pgadmin` for pgAdmin on port `5050`. |
| `docker-compose.frank.smtp.yaml` | A MailSlurper test mailbox. The web interface is on `http://localhost:8026/`. You still have to enable SMTP and the [rejection reasons](../deploy-and-configure/rejection-email.mdx). |
| `docker-compose.frank.dev.utrecht.yaml` | Enables SMTP and the rejection email for all three reasons with the bundled `unable-to-add-document-to-case-default` template. It is a development convenience, not a recommended production setting. |
| `docker-compose.openforms.dev.yaml` | An Open Forms stack: Open Forms, its database, Redis, an SMTP container and ClamAV. |
| `docker-compose.notificaties-api.dev.yaml` | A Notificaties API stack: Open Notificaties, its database, Redis, RabbitMQ and a Celery worker. |
| `docker-compose.sentry.dev.yaml` | A Sentry instance on port `9500`. |

For example, to run with PostgreSQL and a test mailbox:

```bash
docker compose -f ./docker-compose.frank.dev.yaml -f ./docker-compose.frank.postgres.yaml -f ./docker-compose.frank.smtp.yaml up --watch --build --force-recreate
```

The contributor guide, [CONTRIBUTING.md](https://github.com/wearefrank/openforms2xxllnc/blob/main/CONTRIBUTING.md), still marks the Open Forms stack as not yet documented.

:::note[Check the Compose file before you combine them]
Validate a combination with `docker compose -f <file> -f <file> config --quiet` before starting it.
:::

## Use the Frank!Runner instead

You can run the integration with the Frank!Runner. `frank-runner.properties` sets `ff.version`. CONTRIBUTING describes sharing one H2 database between Docker and the Frank!Runner. Check that against the current Compose files, which mount a named volume for the H2 data.

## Credentials for development

`src/main/secrets/credentials.properties` lists the aliases the integration uses: `jdbc`, `documenten-api`, `notificaties-api`, `objects-api`, `zaakdms-api` and `noreply-smtp`. Use local values only. Never commit real credentials. Production deployments provide their own file. See [platform requirements](../deploy-and-configure/platform-requirements.md#credential-aliases).

## Work on the documentation

1. Go to the `docusaurus` folder.
1. Install dependencies with `npm ci`.
1. Start the site with `npm start`. It is served on `http://localhost:3000/`.
1. Check links and the production build with `npm run build`.

The [writing guide](https://github.com/wearefrank/openforms2xxllnc/blob/main/docusaurus/docs/_README.md) lists the page conventions.
