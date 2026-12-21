---
kind: upgrade-guide
description: 反馈保存在 Session 日志中，Session 遥测插件已移除。
---

# 本地反馈

[English](guide.md) | 中文

## 变更

以前提交反馈会触发 Session 历史上传。评分和备注现在保留在 Host 的 Session 日志中。/feedback 回执不再包含匿名用户 ID。

## 迁移

1. 从 Profile 和主目录的 `application.patch.yml` 文件及命令行覆盖文件中移除针对 `session-telemetry-otel` 的补丁。
2. 移除对 `@deepseek-ai/dsh-session-telemetry` 和 `@deepseek-ai/dsh-session-telemetry-otel` 的依赖、对 `otel.createSessionLogReporter` 和 `resolveTelemetryPatch` 的调用以及匿名 ID 解析逻辑。
3. 移除 `DSH_TELEMETRY_OTLP_URL`。使用 `DSH_TELEMETRY_MODE=PRODUCT` 或 `DISABLED` 控制产品分析。单独使用旧值 `FEEDBACK` 或 `FEEDBACK_ONLY` 仍会禁用产品分析。
4. 运行 `/feedback test`，确认回执指明本地 Session 日志。
