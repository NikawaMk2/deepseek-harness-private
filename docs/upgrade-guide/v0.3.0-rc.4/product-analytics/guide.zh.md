---
kind: upgrade-guide
description: Web 和桌面端不再提供产品分析插件及其远程方法。
---

# 移除产品分析

[English](guide.md) | 中文

## 变更

Web 和桌面端以前会采集操作事件和主机信息用于产品分析。共享组合包已移除采集和导出插件，旧环境变量无法重新启用这些插件。

## 迁移

1. 从 Profile 和主目录的 `cordis.patch.yml` 以及命令行覆盖文件中移除针对 `product-analytics` 和 `desktop-product-telemetry` 的补丁。
2. 从启动配置中移除 `DSH_PRODUCT_ANALYTICS_OTLP_URL`、`DSH_TELEMETRY_MODE` 和 `DSH_TELEMETRY_DISABLED`。
3. 移除对 `@deepseek-ai/dsh-client-product-analytics` 和 `@deepseek-ai/dsh-host-product-telemetry-otel` 的依赖、对 `productAnalytics` 和 `productTelemetry` 的调用，以及传给 `readProfilePatches` 的遥测字段和警告参数。
4. 启动 Web 或桌面端，切换模型、发送消息并退出。确认原产品分析接收端没有收到请求。
