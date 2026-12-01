import fs from 'node:fs/promises'
import test from 'node:test'
import type { TestContext } from 'node:test'

for await (const fileName of fs.glob('**/*.*', { cwd: 'template' })) {
  console.log('fileName', fileName)
}

const inputText = await fs.readFile(`${import.meta.dirname}/README.md`, 'utf-8')
console.log(inputText)

test('solutions', (t: TestContext) => {
  console.log('  🌟 Part 1 answer:', 1)
  t.assert.strictEqual(1, 1) // Ensures that console logs always run
})
