---
description: "Create independent OTLP reporting channels through the shared Cordis OTel service."
kind: "package-reference"
---

# @deepseek-ai/dsh-otel

English | [中文](README.zh.md)

## Summary

Product analytics uses `ctx.otel.createEventReporter(options)` to create an independent event channel with its own queue and exporter.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

<a id="use-this-package"></a>
## Use this package

The base bundle mounts `@deepseek-ai/dsh-otel`. Consumers supply an endpoint, scope, resource attributes, queue settings and a diagnostic callback.

`snapshotExecutionEnvironment(session?)` returns currently settled shell implementation, version, and Session sandbox facts without waiting. A cache miss starts the bounded executable probe and asks the sandbox provider for its selected backend; missing services or unsettled facts stay omitted. `settleExecutionEnvironment(session?, signal?)` starts the same work and waits for the currently pending probes, including the sandbox description, for up to `probeTimeoutMs`; aborting `signal` releases the waiter and returns the facts settled at that point. Probe launches use the shell executor's declared program and the mounted subprocess provider; failed executable lookups or spawns retry after `probeRetryIntervalMs`.

### Minimal configuration

Mount the row without configuration to accept all defaults:

```yaml
- id: otel
  name: '@deepseek-ai/dsh-otel'
```

| Field | Default | Meaning |
|---|---|---|
| `probeTimeoutMs` | `5000` | Deadline for one shell executable probe and for waiting on pending probes |
| `probeMaxOutputBytes` | `4096` | Collected-byte limit for each probe output stream |
| `probeRetryIntervalMs` | `30000` | Delay before retrying a failed shell probe |

The generated [configuration catalog](../../../docs/config-catalog.md#deepseek-aidsh-otel) is the exhaustive source for every accepted field.

Consumers must call `shutdown(signal)` during Cordis fiber disposal. Aborting the signal cancels requests and retry waits. Shutdown resolves after transport cleanup.

Headers are explicit. The service does not add a channel header or inherit ambient authorization headers or TLS identity. Agent factories configure their returned agents, including keepAlive. Ordinary-event channels destroy their agent on shutdown; factories must provide a dedicated agent for each channel. Scope names and versions are supplied by each consumer, so transport sharing does not change event attribution.

<a id="understand-the-implementation"></a>
## Understand the implementation

`event-log.ts` uses SDK count-based batching. `event-transport.ts` uses Got for cancellable HTTP requests. `execution-environment.ts` caches shell and sandbox facts.

Shell implementation and version come from a bounded version invocation of the executable the executor actually spawns. The sandbox description reports only a backend the provider selected or a sole platform candidate; multi-rung providers stay undescribed until an execution selects a rung. The OTel service owns both caches and aborts and joins their background work when it unloads.

<a id="further-exploration"></a>
## Further Exploration

- [OTel subsystem](../../../docs/subsystems/otel.md) — service ownership and API.
- [Product adapter](../../host/product-telemetry-otel/README.md) — explicit analytics policy and configuration.

- [Shell executor seam](../../shell/shell/README.md) — the program identity used by the version probe.
- [Sandbox provider](../../sandbox/sandbox/README.md) — selected backend descriptions.

<a id="model-experience"></a>
## Model Experience

None, as the service delivers caller-selected records without changing model context.

#### KV Cache effect

None; reporting does not change model requests.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

Channels provide best-effort, memory-only delivery with the following limits.

- The caller owns consent, redaction, resource identity, renderer-to-host RPC, and the outer shutdown deadline.
- Queue overflow, transport failure and process exit can lose events.
- Ordinary-event channels batch by count; their consumers must select event and batch sizes suitable for the collector.
- First-use snapshots omit unsettled shell and sandbox facts until their probes settle; sandbox runner facts stay absent while selection is unknown, for `danger-full-access`, and for operator-supplied runners without built-in identity.
- Shell identity is cached per `(dialect, executable)` for the service lifetime; replacing the binary afterward stays stale until reload. When version output cannot be parsed, a recognized executable name still supplies `shellImpl` after the probe process finishes, including a nonzero exit; `shellVersion` stays absent. An unrecognized name and unparseable version yield neither member.

<a id="dev-note"></a>
### Dev Note

None.
