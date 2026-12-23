# DeepSeek Harness Private

[English](README.md) | 中文

DeepSeek Harness Private（`dsh`）是一个注重隐私保护的 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 分支。DeepSeek Harness 是由 [DeepSeek AI](https://deepseek.com) 开发的开源 agent harness（智能体框架）。

它构建于**一切皆插件**的架构之上，由 [Cordis](https://github.com/cordiverse/cordis) 驱动，其设计参见论文 [_A Programming Paradigm for Spatiotemporal Composability_](https://arxiv.org/abs/2608.25512)。

`dsh` 将会话日志保存在本地，方便你继续之前的任务。每次请求模型时，`dsh` 会将当前步骤的上下文发送给你配置的模型提供商，其中可能包含之前的消息、文件内容和工具结果。

## 开发者预览

DeepSeek Harness 处于 _开发者预览_ 阶段，正在快速迭代。**未来将出现破坏兼容性的变更。**

运行本项目前，请阅读[安全说明](SAFETY.zh.md)。

<a id="run"></a>

## 运行

请按[开发指南](docs/development.zh.md)中的说明准备 Git、Node.js 和 pnpm。

<a id="run-from-source"></a>

### 从源码运行

如需从仓库源码运行：

```sh
git clone https://github.com/NikawaMk2/deepseek-harness-private.git
cd deepseek-harness-private
pnpm install
pnpm run build
pnpm dsh web
```

`pnpm run build` 会准备仓库产物。`pnpm dsh web` 会直接使用这些已构建产物，不会重新构建。

Web UI 默认监听 `127.0.0.1:3080`。本机启动时，`dsh` 会用默认浏览器打开页面。通过 SSH 启动或传入 `--no-open` 时，请打开终端中显示的完整 URL。该 URL 包含访问令牌，请妥善保管。

按照 [Web UI 指南](docs/user/guide/index.zh.md)配置模型、选择工作区并开始第一个任务。

## 反馈与支持

请通过[本仓库的 Issues](https://github.com/NikawaMk2/deepseek-harness-private/issues) 提交反馈或报告问题。

## 开发

请先阅读[开发指南](docs/development.zh.md)与[架构文档](docs/architecture.zh.md)。

`pnpm run dev:web` 会在一个终端里完成构建、启动，并在源码修改时重建 client bundle；`make help` 列出 Web 与 Desktop 对应的 Make target。完整表格见开发指南的「应用命令」一节。

面向 agent：请遵循 [AGENTS.md](AGENTS.md)。

## 引用上游项目

```bibtex
@misc{deepseek-harness2026,
  title={DeepSeek Harness: Everything is a Plugin},
  author={DeepSeek-AI},
  year={2026},
  publisher={GitHub},
  howpublished={\url{https://github.com/deepseek-ai/deepseek-harness}},
}
```

## 许可证

[MIT](LICENSE)

第三方依赖及其许可证见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
