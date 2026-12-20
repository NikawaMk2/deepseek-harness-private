---
kind: upgrade-guide
description: "DeepSeek 模型请求省略三个 Harness 标头，适配器不再接受 resolveUserId。"
---

# DeepSeek 模型请求标头

[English](guide.md) | 中文

## 变更

DeepSeek 模型请求此前会携带匿名安装 id、可用的会话 id 和用于标记压缩调用的标头。现在，API 密钥与账户两条路由的适配器均省略这些标头，包括发往自定义端点的请求。

## 迁移

1. 构造 `DeepSeekAdapter` 时，从 `DeepSeekAdapterOptions` 中移除 `resolveUserId`。运行 TypeScript 构建。
2. 更新要求提供 `x-deepseek-harness-user-id`、`x-deepseek-harness-session-id` 或 `x-deepseek-harness-compact` 的网关规则。确认普通请求和压缩请求在省略这些标头时均能成功。
