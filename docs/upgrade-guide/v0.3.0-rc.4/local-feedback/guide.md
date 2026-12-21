---
kind: upgrade-guide
description: Feedback stays in the Session log and the Session telemetry plugins are removed.
---

# Local feedback

English | [中文](guide.zh.md)

## Change

Feedback previously triggered an upload of Session history. Ratings and remarks now stay in the host's Session log. The /feedback acknowledgement no longer includes an anonymous user ID.

## Migration

1. Remove patches targeting `session-telemetry-otel` from profile and home `cordis.patch.yml` files and command-line overlays.
2. Remove dependencies on `@deepseek-ai/dsh-session-telemetry` and `@deepseek-ai/dsh-session-telemetry-otel`, calls to `otel.createSessionLogReporter` and `resolveTelemetryPatch`, and parsing of the anonymous ID.
3. Remove `DSH_TELEMETRY_OTLP_URL`.
4. Run `/feedback test` and check that the acknowledgement identifies the local Session log.
