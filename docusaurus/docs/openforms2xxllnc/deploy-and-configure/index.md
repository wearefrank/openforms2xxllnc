---
sidebar_position: 10
---

# Deploy and configure

Use these pages to bring the integration into an environment and connect it. Frank!Framework topics that apply to every Frank!Framework application, such as database connections or endpoint security, are not repeated here. [Platform requirements](./platform-requirements.md) lists what this integration needs from the platform.

## Checklist

1. Check the [platform requirements](./platform-requirements.md): Frank!Framework version, database, credential aliases and the endpoints you must protect.
1. [Deploy](./deployment.mdx) the image with Docker or Helm and check that it is ready.
1. Choose the [registration route](./registration.mdx) and configure Open Forms and, for the notification route, the Notificaties API. On the notification route, [create the subscription](./registration.mdx#create-the-notificaties-api-subscription) once. Nothing does it automatically.
1. Configure the [connections](./connections.md): the Documenten API, the three xxllnc StUF services and the credentials for each.
1. Optional: configure [rejection emails and templates](./rejection-email.mdx). Decide how to treat the three rejection reasons before enabling any of them.
1. Optional: enable [automatic retries](./automatic-errorstore-retries.md) and a [scheduled pause](./scheduled-start-stop-receiver.md).
1. Optional: enable [source cleanup](../use-and-operate/workflows/source-cleanup.md) once the integration runs correctly without it.
1. Test with synthetic data, then review [personal data and retention](../use-and-operate/privacy.md) before accepting real submissions.

## Where each setting lives

| Topic | Page |
| --- | --- |
| Frank!Framework version, datasource, aliases, endpoint protection | [Platform requirements](./platform-requirements.md) |
| Image, Compose, Helm values | [Deploy the integration](./deployment.mdx) |
| Direct or notification route, subscription | [Open Forms registration](./registration.mdx) |
| Endpoints, aliases, timeouts, StUF sender and receiver | [Connections and StUF messages](./connections.md) |
| Email switches, templates, variables | [Rejection emails and templates](./rejection-email.mdx) |
| Retry schedule and limits | [Automatic ErrorStore retries](./automatic-errorstore-retries.md) |
| Pausing the selector | [Scheduled start and stop](./scheduled-start-stop-receiver.md) |
| Every property with its default | [Properties](../reference/properties.md) |
