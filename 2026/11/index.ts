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

function doInstruction(acc: number, instruction: Instruction) {
	return instruction.type === 'add' ? acc + instruction.value : instruction.value - acc
}

function checkCondition(acc: number, condition: Instruction['condition']) {
	if (!condition) return true
	if (condition.type === 'greater') return acc > condition.value
	return acc < condition.value
}

function runProgram(acc: number, instructions: Instruction[]) {
	for (const instruction of instructions) {
		if (checkCondition(acc, instruction.condition)) {
			acc = doInstruction(acc, instruction)
		}
	}
	return acc
}

export const getPart1Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const parsed = parseInput(input)
	const answer = runProgram(2026, parsed)
	return answer
}

export const part1Examples: Example[] = [
	[
		`acc = acc + 48 if acc < 460
acc = 1538 - acc
acc = 2109 - acc if acc > 1055
acc = acc + 513
acc = acc + -8 if acc > 1554
acc = 3937 - acc
acc = 4773 - acc if acc > 2385
acc = acc + 1 if acc > 2380
acc = 4765 - acc if acc < 2382
acc = acc + -1 if acc < 2384
acc = 4769 - acc if acc < 2385
acc = acc + -359`,
		'3545',
	],
]

function getConditionMinMax(condition: Condition) {
	if (condition.type === 'greater') return [condition.value + 1, Infinity]
	else return [-Infinity, condition.value - 1]
}

function doInstructionOnRange(range: Range, instruction: Instruction): Range {
	const done = range.map((v) => doInstruction(v, instruction)) as Range
	if (done[0] > done[1]) return [done[1], done[0]]
	return done
}

function addOrCombineRange(rangeCounts: CountedRange[], range: CountedRange) {
	for (const existingRange of rangeCounts) {
		if (existingRange[0][0] === range[0][0] && existingRange[0][1] === range[0][1]) {
			existingRange[1] += range[1]
			return
		}
	}
	rangeCounts.push(range)
}

type Range = [min: number, max: number]
type CountedRange = [Range, count: number]

export const getPart2Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const parsed = parseInput(input)
	let rangeCounts: CountedRange[] = [[[-Infinity, Infinity], 1]]
	for (const instruction of parsed) {
		if (!instruction.condition) {
			rangeCounts = rangeCounts.map(([r, c]) => [doInstructionOnRange(r, instruction), c])
		} else {
			const [cMin, cMax] = getConditionMinMax(instruction.condition)
			const newRanges: CountedRange[] = []
			for (let r = 0; r < rangeCounts.length; r++) {
				const [[rMin, rMax], count] = rangeCounts[r]
				if (rMin > cMax || rMax < cMin) {
					addOrCombineRange(newRanges, rangeCounts[r])
				} else if (rMin >= cMin && rMax <= cMax) {
					const newRange = doInstructionOnRange(rangeCounts[r][0], instruction)
					addOrCombineRange(newRanges, [newRange, count])
				} else if (rMax >= cMin && rMax <= cMax) {
					addOrCombineRange(newRanges, [[rMin, cMin - 1], count])
					const upper = doInstructionOnRange([cMin, rMax], instruction)
					addOrCombineRange(newRanges, [upper, count])
				} else if (rMin <= cMax && rMin >= cMin) {
					const lower = doInstructionOnRange([rMin, cMax], instruction)
					addOrCombineRange(newRanges, [lower, count])
					addOrCombineRange(newRanges, [[cMax + 1, rMax], count])
				}
			}
			rangeCounts = newRanges
		}
	}
	let total = 0
	for (const [[min, max], count] of rangeCounts) {
		if (min <= 2026 && max >= 2026) total += count
	}
	return total
}

export const part2Examples: Example[] = [[part1Examples[0][0], '40']]
