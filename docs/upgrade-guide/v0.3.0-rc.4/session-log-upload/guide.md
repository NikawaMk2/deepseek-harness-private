---
kind: upgrade-guide
description: DeepSeek requests no longer include Session logs or subagent relationship headers.
---

# Session log upload

English | [中文](guide.zh.md)

## Change

The base and minimal SDK bundles no longer load `@deepseek-ai/dsh-session-log-deepseek`. Requests omit `dsh_session_log`, `x-deepseek-harness-session-type` and `x-deepseek-harness-subagent-parent-session-id`. General settings no longer offer an upload switch. Local storage and downloads remain available.

## Migration

Remove `session-log-deepseek` and `ui-settings-session-log` entries from custom profiles and patches. Remove calls to `sessionLogDeepSeek.registerExclusion` and unset `DSH_SESSION_LOG_ALLOW_CUSTOM_ENDPOINTS`. Old settings cannot enable uploads. Existing Sessions open without conversion and retain previous delivery records.
