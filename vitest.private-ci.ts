/** Private CI shares the unit projects, worker pools and platform exclusions. */
import { defineConfig } from 'vitest/config'
import units from './vitest.config.ts'
import { privateCiTests } from './scripts/private-ci-tests.ts'

const setup = units.test?.setupFiles ?? []

export default defineConfig({
  ...units,
  test: {
    ...units.test,
    ...privateCiTests(process.env.TEST_MODE, process.env.BASE_SHA, Array.isArray(setup) ? setup : [setup]),
  },
})
