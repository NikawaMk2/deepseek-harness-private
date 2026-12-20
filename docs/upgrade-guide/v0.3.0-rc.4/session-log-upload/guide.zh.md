---
kind: upgrade-guide
description: DeepSeek 请求不再包含会话日志和子智能体关系请求头。
---

# 会话日志上传

[English](guide.md) | 中文

## 变更

基础包和最小 SDK 包不再加载 `@deepseek-ai/dsh-session-log-deepseek`。请求不再包含 `dsh_session_log`、`x-deepseek-harness-session-type` 和 `x-deepseek-harness-subagent-parent-session-id`。常规设置不再提供上传开关。仍可在本地保存和下载日志。

## 迁移

从自定义配置和补丁中移除 `session-log-deepseek` 和 `ui-settings-session-log` 条目。移除对 `sessionLogDeepSeek.registerExclusion` 的调用，并取消设置 `DSH_SESSION_LOG_ALLOW_CUSTOM_ENDPOINTS`。旧设置无法启用上传。现有会话无需转换即可打开，并保留以往的送达记录。
