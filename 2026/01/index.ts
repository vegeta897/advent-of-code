const parseInput = (input: string) => {
	return input
		.trim()
		.split('\n')
		.map((v) => +v)
}

function countIds(idList: number[]) {
	const idCounts: [id: number, count: number][] = []
	for (const id of idList) {
		const found = idCounts.find((c) => c[0] === id)
		if (found) {
			found[1]++
		} else {
			idCounts.push([id, 1])
		}
	}
	return idCounts
}

export const getPart1Answer: Answer = (input, example = false) => {
	// if(!example) return 0
	const parsed = parseInput(input)
	const idCounts = countIds(parsed)
	idCounts.sort((a, b) => b[1] - a[1])
	return idCounts[0][0] * idCounts[1][0] * idCounts[2][0]
}

export const part1Examples: Example[] = [
	[
		`57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`,
		'186276',
	],
]

export const getPart2Answer: Answer = (input, example = false) => {
	// if(!example) return 0
	const parsed = parseInput(input)
	const idCounts = countIds(parsed)
	idCounts.sort((a, b) => a[1] - b[1])
	return idCounts[0][0] * idCounts[1][0] * idCounts[2][0]
}

export const part2Examples: Example[] = [[part1Examples[0][0], '193050']]
