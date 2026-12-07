import test from 'node:test'
import type { TestContext } from 'node:test'
import fs from 'node:fs/promises'
import { getPart1Answer, getPart2Answer, part1Examples, part2Examples } from './index.ts'
import { logAnswer } from '#scripts/log.ts'

const inputText = await fs.readFile(`${import.meta.dirname}/input.txt`, 'utf-8')

test('solutions', async (t: TestContext) => {
	console.log('  🌟 Part 1 answer:', await getAndLogAnswer(1))
	part1Examples.forEach(async ([i, a]) =>
		t.assert.strictEqual(`${await getPart1Answer(i, true)}`, `${a}`)
	)
	console.log('🌟🌟 Part 2 answer:', await getAndLogAnswer(2))
	part2Examples.forEach(async ([i, a]) =>
		t.assert.strictEqual(`${await getPart2Answer(i, true)}`, `${a}`)
	)
	t.assert.strictEqual(1, 1) // Ensures that console logs always run
})

async function getAndLogAnswer(part: 1 | 2) {
	console.time(`P${part}`)
	const solution = part === 1 ? getPart1Answer : getPart2Answer
	const answer = `${await solution(inputText)}`
	console.timeEnd(`P${part}`)
	logAnswer(import.meta.dirname, part, answer)
	return answer
}
