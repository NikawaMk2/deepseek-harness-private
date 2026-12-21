---
description: "供业务调用方共享的遥测传输插件。"
kind: "package-group"
---

# telemetry/ — 共享上报

[English](README.md) | 中文

## 概述

产品分析通过 `ctx.otel.createEventReporter(options)` 创建独立的事件通道。每个通道有自己的队列和导出器。

## 目录

- [包](#packages)
- [相关文档](#related-documentation)
- [开发备注](#dev-note)

<a id="packages"></a>
## 包

| 包 | 职责 |
|---|---|
| [`host-environment`](host-environment/README.zh.md) | 共享静态主机环境信息辅助库 |
| [`otel`](otel/README.zh.md) | 创建产品事件通道 |

<a id="related-documentation"></a>
## 相关文档

- [OTel 子系统](../../docs/subsystems/otel.zh.md) — 共享服务与调用方职责。

<a id="dev-note"></a>
## 开发备注

无。
