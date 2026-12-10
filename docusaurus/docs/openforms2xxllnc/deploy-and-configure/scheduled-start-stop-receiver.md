---
sidebar_position: 70
---

# Scheduled start and stop

Use the scheduler to pause the `WorkflowSelector` receiver during planned backend maintenance. The integration can still accept and queue submissions while the receiver is stopped. This pauses selection of new submissions; it does not stop the separate downstream receivers or cancel work they already have.

Both jobs are disabled by default. Set their [Quartz cron expressions](https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html) before enabling them. For example, these settings stop the receiver at midnight and start it at 05:00 each day:

```properties title="DeploymentSpecifics.properties"
openforms2xxllnc.workflows.scheduled-stop-receiver.workflow-selector.enabled=true
openforms2xxllnc.workflows.scheduled-stop-receiver.workflow-selector.cron-expression=0 0 0 * * ?
openforms2xxllnc.workflows.scheduled-start-receiver.workflow-selector.enabled=true
openforms2xxllnc.workflows.scheduled-start-receiver.workflow-selector.cron-expression=0 0 5 * * ?
```

Verify the scheduler's time zone and the enabled jobs in the Frank!Console. With Helm chart `1.1.1`, the documented nested `workflowSelector` chart defaults render as empty start/stop properties. Inspect the `-specifics` ConfigMap and confirm the effective property values and next trigger time before relying on a maintenance window.
