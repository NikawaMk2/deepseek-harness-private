# DeepSeek Harness Private

English | [中文](README.zh.md)

DeepSeek Harness Private (`dsh`) is a privacy-focused fork of [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness), an open-source agent harness developed by [DeepSeek AI](https://deepseek.com).

It is built on an **everything-is-a-plugin** architecture and powered by [Cordis](https://github.com/cordiverse/cordis), whose design is described in [_A Programming Paradigm for Spatiotemporal Composability_](https://arxiv.org/abs/2608.25512).

`dsh` stores session logs locally so you can resume your work. Each model request sends the context for that step to your configured model provider. This can include earlier messages, file contents, and tool results.

## Developer preview

DeepSeek Harness is in _developer preview_ and iterating rapidly. **THERE WILL BE COMPATIBILITY-BREAKING CHANGES.**

Review the [safety notice](SAFETY.md) before running the project.

## Run

Set up Git, Node.js, and pnpm as described in the [development guide](docs/development.md).

### Run from source

To run from a repository checkout:

```sh
git clone https://github.com/NikawaMk2/deepseek-harness-private.git
cd deepseek-harness-private
pnpm install
pnpm run build
pnpm dsh web
```

`pnpm run build` prepares the repository artifacts. `pnpm dsh web` uses those built artifacts without rebuilding.

The Web UI listens on `127.0.0.1:3080` by default. `dsh` opens it in your default browser on a local launch. Over SSH or with `--no-open`, open the full URL printed in the terminal. It contains an access token, so keep it private.

Follow the [Web UI guide](docs/user/guide/index.md) to configure a model, choose a workspace, and start your first task.

## Feedback and support

Submit feedback or report bugs through [this repository's issue tracker](https://github.com/NikawaMk2/deepseek-harness-private/issues).

## Development

Start with the [development guide](docs/development.md) and [architecture documentation](docs/architecture.md).

`pnpm run dev:web` builds, serves, and rebuilds client bundles on source edits in one terminal, and `make help` lists the matching Make targets for Web and Desktop; the guide's application commands section owns the full table.

For agents, follow [AGENTS.md](AGENTS.md).

## Citing the upstream project

```bibtex
@misc{deepseek-harness2026,
  title={DeepSeek Harness: Everything is a Plugin},
  author={DeepSeek-AI},
  year={2026},
  publisher={GitHub},
  howpublished={\url{https://github.com/deepseek-ai/deepseek-harness}},
}
```

## License

[MIT](LICENSE)

Third-party dependencies and their licenses are disclosed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
