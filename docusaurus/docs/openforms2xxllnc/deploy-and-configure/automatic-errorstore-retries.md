---
sidebar_position: 60
---

# Automatic ErrorStore retries

Automatic retries are **disabled in the application's defaults**. The published Helm chart `1.1.1` enables them, including explicit per-stage settings. Inspect the rendered values for your deployment. When enabled with the application's default schedule, retries run every 30 minutes, with a configured maximum of five retries. Schedules use [Quartz cron expressions](https://www.quartz-scheduler.org/documentation/quartz-2.3.0/tutorials/crontrigger.html).

## Enable retries

Set the global defaults in your deployment properties, for example:

```properties title="DeploymentSpecifics.properties"
openforms2xxllnc.workflows.auto-retries.enabled=true
openforms2xxllnc.workflows.auto-retries.cron-expression=0 0/30 * * * ?
openforms2xxllnc.workflows.auto-retries.max-retries=5
```

To override one stage, put its name between `auto-retries` and `enabled`, `cron-expression`, or `max-retries`. For example, `openforms2xxllnc.workflows.auto-retries.add-documents-to-case.enabled=false` leaves document failures for manual handling even when automatic retries are enabled globally.

| Stage | What it retries |
| --- | --- |
| `workflow-selector` | Failed submissions, including case lookup and validation. |
| `add-documents-to-case` | Failed requests to fetch or add documents to the case. |
| `send-no-reply-user-email` | Failed rejection emails. |
| `cleanup-submission` | Failed [source cleanup](../use-and-operate/workflows/source-cleanup.md), without uploading again. Available with the cleanup change ([#144](https://github.com/wearefrank/openforms2xxllnc/pull/144)). |

## How the limit works

Each scheduled run looks at the failed entries of the stage's slot. An entry is moved back to the queue while its retry counter is below the maximum, and the counter is incremented. The counter is empty at the first failure and the first automatic retry sets it to `0`, so that retry is not counted. As implemented in release 1.2.10, a limit of `5` therefore allows six automatic retries, and a limit of `0` still allows one. After that, the entry stays in the error storage until someone retries it manually.

Retries run at the schedule's interval and do not undo earlier external calls. Read [Operate the integration](../use-and-operate/operate.md) before retrying an upload that may have partly succeeded.

## Retry from the failed stage

1. Find the failed message in the Frank!Console's ErrorStore. Use its Ladybug report to identify the failing call.
1. Resolve the underlying problem, such as an unavailable service or missing permissions.
1. Retry the message in the failed stage. For a cleanup failure, retry cleanup rather than submitting the form or replaying the upload.
