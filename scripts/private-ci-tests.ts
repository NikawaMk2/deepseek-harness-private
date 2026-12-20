/** Select Private CI unit tests from the committed diff against the PR or dispatch base. */
import { execFileSync } from 'node:child_process'
import { posix } from 'node:path'
import type { Reporter } from 'vitest/node'

function gitPaths(...args: string[]): string[] {
  return execFileSync('git', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
    .split('\0').filter(Boolean)
}

/**
 * Expand package manifests to tracked inputs for Vitest's import graph.
 * @param changed Repository-relative paths on either side of the change.
 * @param setup Shared setup files from the unit configuration.
 * @returns A global trigger or the directories whose contents must count as changed.
 */
function affectedScope(changed: string[], setup: string[]) {
  const global = changed.find(path => path === 'package.json' || path === 'vitest.shared.ts'
    || /^(?:vitest|vite)(?:\.[^/]+)?\.config\.[^/]+$/.test(path)
    || setup.some(file => posix.normalize(file) === path))
  const directories = changed.filter(path => path.endsWith('/package.json')).map(path => posix.dirname(path))
  return { global, directories }
}

/**
 * Configure the private workflow without changing local Vitest defaults.
 * @param mode Workflow choice shared by automatic and manual runs.
 * @param base Git commit used for affected selection.
 * @param setup Shared unit test setup files.
 * @returns Vitest source filters and a reporter for the selected file count.
 */
export function privateCiTests(mode: string | undefined, base: string | undefined, setup: string[]) {
  const reporter: Reporter = {
    onTestRunStart(specs) {
      console.log(`Private CI unit tests: mode=${mode} selected=${specs.length} files`)
    },
  }
  const reporters: ('default' | Reporter)[] = ['default', reporter]
  if (mode === 'full' || mode === 'sandbox') {
    console.log(`Private CI unit tests: mode=${mode} (manual selection)`)
    return { reporters }
  }
  if (mode !== 'affected') throw new Error('Expected TEST_MODE=affected, full or sandbox')
  if (!base || !/^[a-f0-9]{40}$/.test(base)) throw new Error('Expected the comparison commit SHA in BASE_SHA')
  const changed = gitPaths('diff', '--name-only', '--no-renames', '-z', `${base}...HEAD`, '--')
  const { global, directories } = affectedScope(changed, setup)
  console.log(`Private CI unit tests: mode=affected base=${base} changed=${changed.length}`)
  if (global) {
    console.log(`Private CI unit tests: effective=full triggered by ${JSON.stringify(global)}`)
    return { reporters }
  }
  const inputs = directories.length ? gitPaths('--literal-pathspecs', 'ls-files', '-z', '--', ...directories) : []
  const related = [...new Set([...changed, ...inputs])]
  console.log(`Private CI unit tests: related inputs=${related.length} package directories=${JSON.stringify(directories)}`)
  return { reporters, related, forceRerunTriggers: [], passWithNoTests: true }
}
