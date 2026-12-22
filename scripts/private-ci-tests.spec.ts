/** Private CI test selection and file progress. */
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { privateCiTests } from './private-ci-tests.ts'

const git = vi.hoisted(() => vi.fn<(...args: unknown[]) => string>())
vi.mock('node:child_process', () => ({ execFileSync: git }))

const base = '1'.repeat(40)
const setup = ['./scripts/setup.ts']

beforeEach(() => {
  vi.spyOn(console, 'log').mockImplementation(() => {})
})

afterEach(() => {
  vi.restoreAllMocks()
  git.mockReset()
})

it('lists selected files and reports results in completion order across runs', () => {
  const [standard, reporter] = privateCiTests('full', undefined, setup).reporters
  expect(standard).toBe('default')
  const first = { moduleId: 'a/unit.spec.ts' }
  const second = { moduleId: 'b/unit.spec.ts' }
  const third = { moduleId: 'c/unit.spec.ts' }
  vi.mocked(console.log).mockClear()
  reporter.onTestRunStart([first, second, third])
  reporter.onTestModuleEnd({ ...second, state: () => 'failed', diagnostic: () => ({ duration: 12.7 }) })
  reporter.onTestModuleEnd({ ...third, state: () => 'skipped', diagnostic: () => ({ duration: 0 }) })
  reporter.onTestModuleEnd({ ...first, state: () => 'passed', diagnostic: () => ({ duration: 42 }) })
  reporter.onTestRunStart([])
  expect(vi.mocked(console.log).mock.calls.flat()).toEqual([
    'Private CI unit tests: mode=full selected=3 files',
    '::group::Selected test files (3)',
    '"a/unit.spec.ts"',
    '"b/unit.spec.ts"',
    '"c/unit.spec.ts"',
    '::endgroup::',
    '[1/3] 33.3% failed "b/unit.spec.ts" 13ms',
    '[2/3] 66.6% skipped "c/unit.spec.ts" 0ms',
    '[3/3] 100.0% passed "a/unit.spec.ts" 42ms',
    'Private CI unit tests: mode=full selected=0 files',
  ])
  reporter.onTestRunStart([first])
  reporter.onTestModuleEnd({ ...first, state: () => 'passed', diagnostic: () => ({ duration: 1 }) })
  expect(console.log).toHaveBeenLastCalledWith('[1/1] 100.0% passed "a/unit.spec.ts" 1ms')
})

it('includes package tests, sources for importers and other changed files once', () => {
  git.mockReturnValueOnce('packages/a/b/package.json\0other.ts\0packages/a/b/src/index.ts\0')
    .mockReturnValueOnce('packages/a/b/package.json\0packages/a/b/src/index.ts\0packages/a/b/tests/a.spec.ts\0')
  const result = privateCiTests('affected', base, setup)
  expect(git.mock.calls[0]?.[1]).toEqual(['diff', '--name-only', '--no-renames', '-z', `${base}...HEAD`, '--'])
  expect(git.mock.calls[1]?.[1]).toEqual(['--literal-pathspecs', 'ls-files', '-z', '--', 'packages/a/b'])
  expect(result).toMatchObject({
    forceRerunTriggers: [],
    related: ['packages/a/b/package.json', 'other.ts', 'packages/a/b/src/index.ts', 'packages/a/b/tests/a.spec.ts'],
  })
})

it.each(['package.json', 'vitest.config.ts', 'vitest.web.config.ts', 'vite.config.mts', 'vitest.shared.ts', 'scripts/setup.ts'])(
  'runs all tests for %s', (path) => {
    git.mockReturnValueOnce(`apps/web/package.json\0${path}\0`)
    expect(privateCiTests('affected', base, setup)).not.toHaveProperty('related')
    expect(console.log).toHaveBeenCalledWith(expect.stringContaining(`effective=full triggered by ${JSON.stringify(path)}`))
    expect(git).toHaveBeenCalledOnce()
  },
)

it.each([{ paths: [] }, { paths: ['src/file.ts'] }, { paths: ['docs/notes.md'] }])('filters ordinary changes $paths', ({ paths }) => {
  git.mockReturnValueOnce(paths.join('\0'))
  expect(privateCiTests('affected', base, setup)).toMatchObject({ related: paths, passWithNoTests: true })
  expect(git).toHaveBeenCalledOnce()
})

it.each(['full', 'sandbox'])('keeps the %s workflow filters without comparing commits', (mode) => {
  expect(privateCiTests(mode, undefined, setup)).not.toHaveProperty('related')
  expect(git).not.toHaveBeenCalled()
})

it('rejects unknown modes and missing or invalid comparison bases', () => {
  expect(() => privateCiTests('other', base, setup)).toThrow('TEST_MODE')
  for (const value of [undefined, '', '--stat']) {
    expect(() => privateCiTests('affected', value, setup)).toThrow('BASE_SHA')
  }
  expect(git).not.toHaveBeenCalled()
})
