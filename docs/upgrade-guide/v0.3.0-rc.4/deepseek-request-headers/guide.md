---
kind: upgrade-guide
description: "DeepSeek model requests omit three Harness headers and the adapter no longer accepts resolveUserId."
---

# DeepSeek model request headers

English | [中文](guide.zh.md)

## Change

DeepSeek model requests previously included an anonymous installation id, a Session id when available, and a marker for compaction calls. The adapter omits these headers on both API key and account routes, including custom endpoints.

## Migration

1. Remove `resolveUserId` from `DeepSeekAdapterOptions` when constructing `DeepSeekAdapter`. Run your TypeScript build.
2. Update gateway rules that require `x-deepseek-harness-user-id`, `x-deepseek-harness-session-id`, or `x-deepseek-harness-compact`. Verify that ordinary and compaction requests succeed without these headers.
