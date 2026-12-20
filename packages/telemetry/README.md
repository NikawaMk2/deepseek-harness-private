---
description: "Shared telemetry transport plugins for business consumers."
kind: "package-group"
---

# telemetry/ — shared reporting

English | [中文](README.zh.md)

## Summary

Product analytics uses `ctx.otel.createEventReporter(options)` to create an independent event channel with its own queue and exporter.

## Table of Contents

- [Packages](#packages)
- [Related documentation](#related-documentation)
- [Dev Note](#dev-note)

<a id="packages"></a>
## Packages

| Package | Role |
|---|---|
| [`host-environment`](host-environment/README.md) | Shared static host environment helpers |
| [`otel`](otel/README.md) | Creates product event channels |

<a id="related-documentation"></a>
## Related documentation

- [OTel subsystem](../../docs/subsystems/otel.md) — shared service and consumer ownership.

<a id="dev-note"></a>
## Dev Note

None.
