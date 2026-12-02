const parseInput = (input: string) => {
	return input.trim().split('')
	// .map((v) => +v)
}

function travel(instructions: string[]) {
	const pattern = 'roygbv'
	let distance = 0
	for (const instruction of instructions) {
		do {
			distance++
		} while (pattern[distance % pattern.length] !== instruction)
	}
	return distance
}

export const getPart1Answer: Answer = (input, example = false) => {
	// if(!example) return 0
	const parsed = parseInput(input)
	const distance = travel(parsed)
	return distance
}

export const part1Examples: Example[] = [[`obbvb`, '16']]

export const getPart2Answer: Answer = (input, example = false) => {
	// if(!example) return 0
	const parsed = parseInput(input)
	const sortPattern = 'oygbvr'
	const sorted = parsed.sort((a, b) => sortPattern.indexOf(b) - sortPattern.indexOf(a))
	const distance = travel(sorted)
	return distance
}

export const part2Examples: Example[] = [['rybryb', '32']]
