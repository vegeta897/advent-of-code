import fs from 'node:fs/promises'

type Condition = { type: 'greater' | 'lesser'; value: number }
type Instruction = {
	text: string
	type: 'add' | 'subtract'
	value: number
	condition: false | Condition
}
const parseInput = (input: string): Instruction[] => {
	return input
		.trim()
		.split('\n')
		.map((text) => {
			const [instruction, conditionText] = text.slice(6).split(' if acc ')
			let condition: false | { type: 'greater' | 'lesser'; value: number } = false
			if (conditionText) {
				const value = +conditionText.split(' ')[1]
				condition = {
					type: conditionText.includes('>') ? 'greater' : 'lesser',
					value,
				}
			}
			if (instruction.includes(' + ')) {
				return {
					text,
					type: 'add',
					value: +instruction.split(' + ')[1],
					condition,
				}
			} else {
				return {
					text,
					type: 'subtract',
					value: +instruction.split(' - ')[0],
					condition,
				}
			}
		})
}

function checkCondition(acc: number, condition: Instruction['condition']) {
	if (!condition) return true
	if (condition.type === 'greater') return acc > condition.value
	return acc < condition.value
}

function reverseInstruction(acc: number, instruction: Instruction) {
	if (instruction.type === 'add') return acc - instruction.value
	else return instruction.value - acc
}

export const getPart2AnswerOld: Answer = (input, example = false) => {
	// if (!example) return 0
	const parsed = parseInput(input)
	const reversed = parsed.toReversed()
	const accs: [value: number, startInst: number][] = [[2026, 0]]
	// const values: Set<number> = new Set()
	let possible = 0
	while (accs.length > 0) {
		let [acc, startInst] = accs.pop()!
		// console.log(acc, startInst)
		let complete = true
		for (let i = startInst; i < reversed.length; i++) {
			const instruction = reversed[i]
			// console.log(acc, '=', instruction.text.split(' = ')[1])
			const prevAcc = reverseInstruction(acc, instruction)
			if (!instruction.condition) {
				acc = prevAcc
				continue
			}
			const doable = checkCondition(prevAcc, instruction.condition)
			const skippable = !checkCondition(acc, instruction.condition)
			if (doable && !skippable) {
				acc = prevAcc
				continue
			}
			if (skippable && !doable) continue
			if (!doable && !skippable) {
				complete = false
				break
			}
			accs.push([prevAcc, i + 1]) // doable
		}
		if (complete) {
			possible += 1
			if (possible === 1) {
				// const check = runProgram(acc, parsed)
				// console.log('first valid', acc, check)
			}
			if (example || possible % 2 ** 27 === 0) {
				// const check = runProgram(acc, parsed)
				console.log(possible, accs)
			}
		}
	}
	// console.log(values.size)
	return possible
}

const inputText = await fs.readFile(`${import.meta.dirname}/input.txt`, 'utf-8')
console.log(getPart2AnswerOld(inputText))
