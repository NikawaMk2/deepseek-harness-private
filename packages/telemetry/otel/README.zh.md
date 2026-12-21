---
description: "通过共享 Cordis OTel 服务创建独立的 OTLP 上报通道。"
kind: "package-reference"
---

# @deepseek-ai/dsh-otel

[English](README.md) | 中文

## 概述

产品分析通过 `ctx.otel.createEventReporter(options)` 创建独立的事件通道。每个通道有自己的队列和导出器。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与后续工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

<a id="use-this-package"></a>
## 使用本包

base 组合包挂载 `@deepseek-ai/dsh-otel`。调用方提供端点、scope、资源属性、队列设置和诊断回调。

`snapshotExecutionEnvironment(session?)` 不等待地返回当前已就绪的 shell 实现、版本及 Session 沙箱事实。缓存未命中时会在后台启动有界可执行文件探测，并向沙箱提供方读取已选后端；服务缺失或尚未就绪的事实会被省略。`settleExecutionEnvironment(session?, signal?)` 启动同样的工作，并最多等待当前在途探测（包括沙箱描述）`probeTimeoutMs`；中止 `signal` 会释放等待并返回当时已就绪的事实。探测启动使用 shell 执行器声明的程序和已挂载的 subprocess 提供方；可执行文件查找或启动失败会在 `probeRetryIntervalMs` 后重试。

### 最小配置

不配置字段时使用全部默认值：

```yaml
- id: otel
  name: '@deepseek-ai/dsh-otel'
```

| 字段 | 默认值 | 含义 |
|---|---|---|
| `probeTimeoutMs` | `5000` | 单次 shell 可执行文件探测及等待在途探测的期限 |
| `probeMaxOutputBytes` | `4096` | 每次探测每个输出流的采集字节上限 |
| `probeRetryIntervalMs` | `30000` | shell 探测失败后的重试延迟 |

完整配置字段见生成的[配置目录](../../../docs/config-catalog.zh.md#deepseek-aidsh-otel)。

调用方必须在 Cordis fiber 释放时调用 `shutdown(signal)`。中止信号会取消请求与重试等待，清理传输资源后关闭完成。

Header 显式提供。服务不会附加 channel header，也不继承环境中的授权 header 或 TLS 身份。Agent factory 配置返回的 agent，包括 keepAlive。普通事件通道在关闭时销毁自己的 agent；factory 必须为每个通道提供独立 agent。每个调用方提供 scope 名称和版本，因此共享传输不会改变事件归属。

<a id="understand-the-implementation"></a>
## 理解实现

`event-log.ts` 使用 SDK 按数量批处理事件。`event-transport.ts` 使用 Got 发送可取消的 HTTP 请求。`execution-environment.ts` 缓存 shell 和沙箱信息。

shell 实现与版本来自对执行器实际启动的可执行文件进行的有界版本调用。沙箱描述只报告提供方已选择的后端或单候选平台后端；多候选提供方在实际执行选定后端前保持未描述。OTel 服务持有两份缓存，并在卸载时中止并等待其后台工作。

<a id="further-exploration"></a>
## 进一步探索

- [OTel 子系统](../../../docs/subsystems/otel.zh.md) — 服务职责与 API。
- [产品适配器](../../host/product-telemetry-otel/README.zh.md) — 显式埋点策略和配置。

- [Shell 执行器 seam](../../shell/shell/README.zh.md) — 版本探测使用的程序身份。
- [沙箱提供方](../../sandbox/sandbox/README.zh.md) — 已选后端描述。

<a id="model-experience"></a>
## 模型体验

无，因为服务只投递调用方选择的记录，不改变模型上下文。

#### KV Cache 影响

无；上报不改变模型请求。

## 已知限制与后续工作

<a id="known-limitations-and-deferred-work"></a>

通道提供尽力而为的纯内存投递，具有以下限制。

- 调用方负责同意、脱敏、resource 身份、renderer 到 Host 的 RPC 及外层关闭期限。
- 队列溢出、传输失败和进程退出可能造成事件丢失。
- 普通事件通道按条数聚合；调用方必须选择适合 collector 的事件和批次大小。
- 首次快照在探测完成前省略尚未就绪的 shell 与沙箱事实；选择未知、`danger-full-access` 及无内置身份的运维自定义 runner 都不报告沙箱 runner。
- shell 身份按 `(dialect, executable)` 在服务生命周期内缓存；之后替换二进制需重载才会更新。版本输出无法解析时，可识别的可执行文件名仍会在探测进程结束后提供 `shellImpl`（非零退出也一样），`shellVersion` 保持缺失；文件名与版本都无法识别时两个成员都缺失。

<a id="dev-note"></a>
### 开发备注

无。
