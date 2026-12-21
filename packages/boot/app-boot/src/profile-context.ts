/** Launcher-owned profile locations and composition inputs. */
import { join } from 'node:path'
import { composeEntries, loadProfileDirectory, PROFILE_PATCH_FILENAME, type Profile } from './profile.ts'
import { loadOptionalPatches, loadOverlayPatches } from './index.ts'
import type { PatchOptions } from '@deepseek-ai/cordis-plugin-include'

/** Application-owned package manager executable; environment applies only to package operations. */
export interface ProfilePnpmInvocation {
  readonly command: string
  readonly args: readonly string[]
  readonly env: Readonly<Record<string, string>>
}

/** Current profile facts; scheduling and mutation belong to their callers. */
export interface ProfileContext {
  readonly name: string
  /** Running dsh release when provided by the launcher. */
  readonly runtimeVersion?: string
  /** Packaged applications supply their bundled runtime instead of a PATH executable. */
  readonly packageManager?: ProfilePnpmInvocation
  readonly dir: string
  readonly patchPath: string
  readonly installAnchor: string
  readonly cwd: string
  readonly home: string
  /** Bundle packages used to start this process, before any persisted edits. */
  readonly startedBundles: readonly string[]
  /** Absolute command-line overlay files in argv order, read on every composition and applied above profile and home patches. */
  readonly overlayPaths: readonly string[]
  /** Launch-time DSH_TELEMETRY_DISABLED value; any non-empty value opts out. */
  readonly telemetryDisabledEnv: string | undefined
  /** Explicit DSH_TELEMETRY_MODE at launch. */
  readonly telemetryModeEnv?: string | undefined
}

declare module '@deepseek-ai/cordis' {
  interface Context {
    /** Present only in a profile launched by dsh. */
    profileContext: ProfileContext
  }
}

/** Read the selected bundles' patches, which apply before the profile patch file.
 * @param binName Diagnostic prefix for malformed or missing configuration.
 * @param context Data supplied by the profile launcher.
 * @param initialProfile Already loaded startup profile; omitted reads the current files.
 * @returns Bundle patches in application order.
 */
export function readBundlePatches(binName: string, context: ProfileContext, initialProfile?: Profile): PatchOptions[] {
  const profile = initialProfile ?? loadProfileDirectory(binName, context.dir, context.installAnchor, { userLayer: false })
  return profile.layers.flatMap(layer => layer.patches)
}

function allowsProductAnalytics(binName: string, raw: string | undefined, warn?: (message: string) => void) {
  const mode = raw || 'PRODUCT'
  if (mode === 'DISABLED' || mode === 'FEEDBACK_ONLY') return false
  const channels = new Set(mode.split(',').map(channel => channel.trim()))
  for (const channel of channels) {
    if (channel !== 'FEEDBACK' && channel !== 'PRODUCT') {
      warn?.(`${binName}: warning: invalid DSH_TELEMETRY_MODE. Product analytics is disabled. `
        + 'Use PRODUCT or DISABLED.')
      return false
    }
  }
  return channels.has('PRODUCT')
}

/** Read current bundle, user, and command-line overlay layers.
 * @param binName Diagnostic prefix for malformed or missing configuration.
 * @param context Data supplied by the profile launcher.
 * @param initialProfile Already loaded startup profile; omitted reads the current files.
 * @param warn Startup diagnostic sink. Omit when recomposing a running profile.
 * @returns Detached ordered patches; this function does not update the Loader.
 * @throws When a present patch file or any overlay file is missing, unreadable, or not a patch list.
 */
export function readProfilePatches(
  binName: string, context: ProfileContext, initialProfile?: Profile, warn?: (message: string) => void,
): PatchOptions[] {
  const patches = structuredClone([
    ...readBundlePatches(binName, context, initialProfile),
    ...(initialProfile?.patches ?? loadOptionalPatches(binName, context.patchPath) ?? []),
    ...(loadOptionalPatches(binName, join(context.home, PROFILE_PATCH_FILENAME)) ?? []),
    ...context.overlayPaths.flatMap(path => loadOverlayPatches(binName, path)),
  ])
  const entries = composeEntries([patches])
  if (context.telemetryDisabledEnv || !allowsProductAnalytics(binName, context.telemetryModeEnv, warn)) {
    for (const { id } of entries) {
      if (id === 'desktop-product-telemetry' || id === 'product-analytics') patches.push({ id, disabled: true })
    }
  }
  return patches
}
