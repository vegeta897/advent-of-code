import test from 'node:test'
import type { TestContext } from 'node:test'
import fs from 'node:fs/promises'
import { getPart1Answer, part1Examples } from './index.ts'
import { logAnswer } from '#scripts/log.ts'

const inputText = await fs.readFile(`${import.meta.dirname}/input.txt`, 'utf-8')

test('solutions', (t: TestContext) => {
	console.log('  🌟 Part 1 answer:', getAndLogAnswer(1))
	part1Examples.forEach(([i, a]) =>
		t.assert.strictEqual(`${getPart1Answer(i, true)}`, `${a}`)
	)
	t.assert.strictEqual(1, 1) // Ensures that console logs always run
})

function getAndLogAnswer(part: 1) {
	console.time(`P${part}`)
	const answer = `${getPart1Answer(inputText)}`
	console.timeEnd(`P${part}`)
	logAnswer(import.meta.dirname, part, answer)
	return answer
}
