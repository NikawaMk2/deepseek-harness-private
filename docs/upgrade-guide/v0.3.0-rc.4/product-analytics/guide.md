---
kind: upgrade-guide
description: Web and Desktop no longer provide product analytics plugins or their remote methods.
---

# Product analytics removal

English | [中文](guide.zh.md)

## Change

Web and Desktop previously collected interaction events and host information for product analytics. The shared bundle no longer includes the collector or exporter. Legacy environment variables cannot enable them.

## Migration

1. Remove patches for `product-analytics` and `desktop-product-telemetry` from profile and home `cordis.patch.yml` files and command-line overlays.
2. Remove `DSH_PRODUCT_ANALYTICS_OTLP_URL`, `DSH_TELEMETRY_MODE` and `DSH_TELEMETRY_DISABLED` from launch settings.
3. Remove dependencies on `@deepseek-ai/dsh-client-product-analytics` and `@deepseek-ai/dsh-host-product-telemetry-otel`, calls to `productAnalytics` and `productTelemetry`, and the telemetry fields and warning argument used with `readProfilePatches`.
4. Launch Web or Desktop, switch models, send a message and quit. Verify that the former product collector received no requests.
