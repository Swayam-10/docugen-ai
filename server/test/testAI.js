// Manual test script for the AI generation service.
// Run with: npm run test:ai
//
// Doesn't use a test framework - just runs generateDocument against a few
// inputs and checks the shape/content of what comes back. If OPENAI_API_KEY
// or GEMINI_API_KEY is set in .env it'll hit the real API, otherwise it
// exercises the mock fallback path.

import 'dotenv/config'
import assert from 'node:assert'
import { generateDocument } from '../src/services/aiService.js'
import { DOC_TYPES, sectionsFor } from '../src/config/docTypes.js'

const SAMPLE_NOTES = `Weekly sync with the mobile team. We reviewed progress on the
new checkout flow - about 80% done, on track for next sprint. Main blocker is
the payment gateway sandbox being flaky. Priya will follow up with the vendor
this week. We also agreed to delay the dark mode rollout until after checkout
ships, since QA capacity is limited. Action: Priya to email the vendor by
Wednesday. Action: Dev team to finish checkout QA by Friday.`

let passed = 0
let failed = 0

// Free-tier API keys allow only a handful of requests per minute. This
// script makes several calls back to back, so we pause between them to
// avoid tripping the rate limit and falling back to mock unnecessarily.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function check(label, fn) {
  try {
    fn()
    console.log(`  ok   - ${label}`)
    passed++
  } catch (err) {
    console.log(`  FAIL - ${label}`)
    console.log(`         ${err.message}`)
    failed++
  }
}

async function testAllDocTypes() {
  console.log(`\nGenerating each document type from the same sample notes...`)
  for (const type of DOC_TYPES) {
    await sleep(4000) // stay under free-tier requests-per-minute limits
    const doc = await generateDocument({ type, rawText: SAMPLE_NOTES, fileName: null })

    check(`${type}: has correct section count`, () => {
      assert.strictEqual(doc.sections.length, sectionsFor(type).length)
    })

    check(`${type}: section headings match config`, () => {
      const expected = sectionsFor(type)
      const actual = doc.sections.map((s) => s.heading)
      assert.deepStrictEqual(actual, expected)
    })

    check(`${type}: every section has non-empty content`, () => {
      doc.sections.forEach((s) => {
        const isEmpty = Array.isArray(s.content) ? s.content.length === 0 : !s.content?.trim()
        assert.ok(!isEmpty, `section "${s.heading}" was empty`)
      })
    })

    console.log(`  (generated via: ${doc.generatedBy})`)
  }
}

async function testEmptyInputDoesNotCrash() {
  console.log(`\nGenerating from near-empty input (edge case)...`)
  await sleep(4000)
  const doc = await generateDocument({ type: 'Project Report', rawText: '   ', fileName: null })
  check('does not throw on whitespace-only input', () => {
    assert.ok(doc.sections.length === 4)
  })
}

async function testUnknownTypeFallsBackToDefaultSections() {
  console.log(`\nGenerating with an unrecognized type (should use default sections)...`)
  await sleep(4000)
  const doc = await generateDocument({ type: 'Not A Real Type', rawText: SAMPLE_NOTES, fileName: null })
  check('falls back to default 4 sections', () => {
    assert.strictEqual(doc.sections.length, 4)
  })
}

async function run() {
  console.log('=== AI generation test run ===')
  console.log(`Provider configured: ${process.env.AI_PROVIDER || 'openai'}`)

  await testAllDocTypes()
  await testEmptyInputDoesNotCrash()
  await testUnknownTypeFallsBackToDefaultSections()

  console.log(`\n${passed} passed, ${failed} failed`)
  process.exit(failed > 0 ? 1 : 0)
}

run()