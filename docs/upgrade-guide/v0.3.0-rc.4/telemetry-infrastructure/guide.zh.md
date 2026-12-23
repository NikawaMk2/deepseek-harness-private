---
kind: upgrade-guide
description: 自定义 profile 和插件无法再使用共享 OTel 服务、主机环境工具和匿名 ID 工具。
---

# 移除共享遥测服务

[English](guide.md) | 中文

## 变更

基础组合包此前挂载 `ctx.otel` 以上报事件并探测环境。DSH 不再提供该服务，也不会读取、创建或删除 `$DSH_HOME/.anonymous-user-id`。会话日志、反馈和 token 统计仍保存在本地。模型请求仍会向配置的提供方发送会话上下文和认证信息。启用远程配置时，DSH 仍会访问配置服务。

## 迁移

1. 从 `cordis.yml`、`cordis.patch.yml` 和覆盖层中移除 `otel` 行（包括 `probeTimeoutMs` 和 `probeRetryIntervalMs`）及其补丁。移除对 `ctx.otel` 的调用以及对 `@deepseek-ai/dsh-otel`、`@deepseek-ai/dsh-host-environment` 和 `@deepseek-ai/dsh-anonymous-user-id` 的导入和依赖。
2. 移除已废弃的[反馈](../local-feedback/guide.zh.md)和[产品分析](../product-analytics/guide.zh.md)启动设置。若旧版 `settings.yaml` 中存在 `product-analytics.enabled`，请将其移除。设置导入器会在 `settings.yaml.imported` 中保留被拒绝的配置节。可以自行删除旧 ID 文件。请保留会话文件。
3. 运行 `dsh --profile web --dump-config`，确认没有 `otel` 行。恢复会话、发送消息并评价回复，确认 ID 文件仍不存在或内容未变。
