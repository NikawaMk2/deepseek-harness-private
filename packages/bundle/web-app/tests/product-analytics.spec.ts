/** Legacy launch settings cannot enable a collector in the shared Web and Desktop roster. */
import { fileURLToPath } from 'node:url'
import { loadOverlayPatches } from '@deepseek-ai/dsh-app-boot'
import { expect, it, vi } from 'vitest'

it('omits product event intake and export even in PRODUCT mode', () => {
  vi.stubEnv('DSH_TELEMETRY_MODE', 'PRODUCT')
  vi.stubEnv('DSH_PRODUCT_ANALYTICS_OTLP_URL', 'http://127.0.0.1:4318/v1/logs')
  try {
    const rows = loadOverlayPatches('web-app', fileURLToPath(new URL('../cordis.patch.yml', import.meta.url)))
      .flatMap(patch => patch.insert ?? [])
    expect(rows.some(row => row.id === 'ui-sidebar-browser')).toBe(true)
    for (const row of rows) {
      expect(row.id).not.toMatch(/product-analytics|desktop-product-telemetry/)
      expect(row.name).not.toMatch(/dsh-client-product-analytics|dsh-host-product-telemetry-otel/)
    }
  } finally {
    vi.unstubAllEnvs()
  }
})
