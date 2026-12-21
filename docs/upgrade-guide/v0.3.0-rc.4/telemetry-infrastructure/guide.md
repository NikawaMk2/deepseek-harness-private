---
kind: upgrade-guide
description: Custom profiles and plugins lose the shared OTel service, host environment helper and anonymous ID helper.
---

# Removal of shared telemetry services

English | [中文](guide.zh.md)

## Change

The base bundle previously mounted `ctx.otel` for reporting and environment probes. DSH no longer provides this service or reads, creates or deletes `$DSH_HOME/.anonymous-user-id`. Session logs, feedback and token counts remain local. Model requests still send conversation context and authentication to the configured provider. Remote configuration still contacts the configuration service when enabled.

## Migration

1. Remove the `otel` row, including `probeTimeoutMs` and `probeRetryIntervalMs`, and patches targeting it from `cordis.yml`, `cordis.patch.yml` and overlays. Remove calls to `ctx.otel` and imports and dependencies on `@deepseek-ai/dsh-otel`, `@deepseek-ai/dsh-host-environment` and `@deepseek-ai/dsh-anonymous-user-id`.
2. Remove the obsolete [feedback](../local-feedback/guide.md) and [product analytics](../product-analytics/guide.md) launch settings. Remove `product-analytics.enabled` from legacy `settings.yaml` if present. The Settings importer leaves rejected sections in `settings.yaml.imported`. You can delete the old ID file yourself. Keep your Session files.
3. Run `dsh --profile web --dump-config` and check that the `otel` row is absent. Resume a Session, send a message and rate the reply. Verify that the ID file remains absent or unchanged.
