import { Context } from '@deepseek-ai/cordis'
import Loader from '@deepseek-ai/cordis-plugin-loader'
import Include from '@deepseek-ai/cordis-plugin-include'
import Storage from '@deepseek-ai/dsh-storage'
import * as StorageJson from '@deepseek-ai/dsh-storage-json'
import * as StorageDomain from '@deepseek-ai/dsh-storage-domain'
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, expect, it, vi } from 'vitest'
import { CONFIG_ENDPOINT } from '../src/config.ts'
import RemoteConfig from '../src/index.ts'
import { load } from 'js-yaml'

const roots: string[] = []
const contexts: Context[] = []
afterEach(async () => {
  await Promise.all(contexts.splice(0).map(ctx => ctx.fiber.dispose()))
  await Promise.all(roots.splice(0).map(root => rm(root, { recursive: true, force: true })))
  vi.unstubAllGlobals()
})

async function boot(root: string, endpoint = 'https://example.test/config', account?: { getDeviceIdentity(): Promise<{ userId: string }> }) {
  const ctx = new Context()
  contexts.push(ctx)
  ctx.baseUrl = pathToFileURL(root).href + '/'
  if (account) ctx.provide('deepseekAccount', account)
  await ctx.plugin(Loader)
  Object.assign(ctx.loader.builtins, { include: Include, storage: Storage, json: StorageJson, domain: StorageDomain, config: RemoteConfig })
  const shipped = load(await readFile(new URL('../../../../apps/desktop-host/cordis.patch.yml', import.meta.url), 'utf8')) as {
    insert: { id: string; disabled: boolean }[]
  }[]
  const row = shipped.flatMap(patch => patch.insert).find(entry => entry.id === 'remote-config')
  if (!row) throw new Error('Missing Desktop remote-config row')
  const configPath = join(root, 'cordis.yml')
  await writeFile(configPath, [
    '- name: cordis:storage', '- name: cordis:json', '  config:', `    root: ${JSON.stringify(join(root, 'storages'))}`,
    '- name: cordis:domain', '  config:', '    backend: json', '- name: cordis:config', `  disabled: ${row.disabled}`,
    '  config:', `    endpoint: ${endpoint}`, endpoint === CONFIG_ENDPOINT ? '    refreshIntervalMs: 100' : '', '',
  ].join('\n'))
  await ctx.loader.create({ name: 'cordis:include', config: { path: pathToFileURL(configPath).href } })
  await ctx.loader.await()
  return ctx
}

it('loads through YAML, persists to the storage root and restores while offline after restart', async () => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-remote-config-'))
  roots.push(root)
  vi.stubGlobal('fetch', async () => new Response('schema_version: 1\nrevision: loader\nfeatures:\n  recommended_update_channel: develop\n'))
  const first = await boot(root)
  await vi.waitFor(() =>{  expect(first.get('remoteConfig')?.get().source).toBe('remote') })
  await vi.waitFor(async () =>{  expect(await readFile(join(root, 'storages/remote_config/snapshots/current.json'), 'utf8')).toContain('loader') })
  const observed = vi.fn()
  const unsubscribe = first.remoteConfig.subscribe(observed)
  expect(observed).toHaveBeenCalledWith(first.remoteConfig.get())
  unsubscribe()
  await first.fiber.dispose()
  vi.stubGlobal('fetch', async () => { throw new Error('offline') })
  const second = await boot(root)
  await vi.waitFor(() =>{  expect(second.get('remoteConfig')?.get()).toMatchObject({
    source: 'cache', configuration: { revision: 'loader' }, features: { recommended_update_channel: 'develop' },
  }) })
})

it.each([
  ['truncated JSON', '{', false],
  ['unsupported version', '{"version":99,"record":{}}', false],
  ['invalid configuration', '{"version":1,"record":{}}', true],
] as const)('replaces %s on refresh and restores the replacement offline', async (_case, damaged, backedUp) => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-remote-config-'))
  roots.push(root)
  const directory = join(root, 'storages/remote_config/snapshots')
  const file = join(directory, 'current.json')
  await mkdir(directory, { recursive: true })
  await writeFile(file, damaged)
  vi.stubGlobal('fetch', async () => new Response('schema_version: 1\nrevision: recovered\nfeatures: {}'))
  const online = await boot(root)
  await vi.waitFor(async () => { expect(await readFile(file, 'utf8')).toContain('recovered') })
  const backup = (await readdir(directory)).find(name => name.startsWith('current.json.bak.'))
  expect(Boolean(backup)).toBe(backedUp)
  if (backup) expect(await readFile(join(directory, backup), 'utf8')).toBe(damaged)
  await online.fiber.dispose()
  vi.stubGlobal('fetch', async () => { throw new Error('offline') })
  const offline = await boot(root)
  await vi.waitFor(() => { expect(offline.remoteConfig.get()).toMatchObject({ source: 'cache', configuration: { revision: 'recovered' } }) })
})

it.each([false, true])('fetches and refreshes without reading identity with account provider: %s', async (withAccount) => {
  const root = await mkdtemp(join(tmpdir(), 'dsh-remote-config-'))
  roots.push(root)
  vi.stubEnv('DSH_HOME', root)
  vi.stubEnv('DSH_TELEMETRY_MODE', 'FEEDBACK,PRODUCT')
  const getDeviceIdentity = vi.fn(async () => ({ userId: 'abc' }))
  const fetcher = vi.fn(async (_url: string, _init: RequestInit) => new Response('schema_version: 1\nrevision: public\nfeatures: {}'))
  vi.stubGlobal('fetch', fetcher)
  try {
    const account = { getDeviceIdentity }
    const ctx = await boot(root, CONFIG_ENDPOINT, withAccount ? account : undefined)
    await vi.waitFor(() => { expect(fetcher.mock.calls.length).toBeGreaterThanOrEqual(2) })
    expect(ctx.remoteConfig.get().source).toBe('remote')
    expect(getDeviceIdentity).not.toHaveBeenCalled()
    expect(await readdir(root)).not.toContain('.anonymous-user-id')
    for (const [url, init] of fetcher.mock.calls) {
      expect(url).toBe(CONFIG_ENDPOINT)
      expect(init.body).toBeUndefined()
      expect(Object.fromEntries(new Headers(init.headers))).toEqual({ accept: 'application/yaml' })
    }
  } finally {
    vi.unstubAllEnvs()
  }
})
