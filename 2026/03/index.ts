const parseInput = (input: string) => {
	const trees: [x: number, y: number][] = []
	const map = input
		.trim()
		.split('\n')
		.map((line) => line.split('') as ('#' | '.')[])
	for (let x = 0; x < map[0].length; x++) {
		for (let y = 0; y < map.length; y++) {
			if (map[y][x] === '#') {
				trees.push([x, y])
			}
		}
	}
	return { map, trees }
}

export const getPart1Answer: Answer = (input, example = false) => {
	// if(!example) return 0
	const { map } = parseInput(input)
	let squares = 0
	for (let x1 = 0; x1 < map[0].length; x1++) {
		for (let y1 = 0; y1 < map.length; y1++) {
			if (map[y1][x1] === '.') continue
			for (let x2 = x1 + 1; x2 < map[0].length; x2++) {
				if (map[y1][x2] === '.') continue
				const size = x2 - x1
				if (y1 + size >= map.length) continue
				if (map[y1 + size][x1] === '#' && map[y1 + size][x2] === '#') {
					squares++
				}
			}
		}
	}
	return squares
}

export const part1Examples: Example[] = [
	[
		`#.#.#
.....
#.#.#
.....
#.#.#`,
		'5',
	],
]

export const getPart2Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const { map, trees } = parseInput(input)
	const foundSquares: Set<string> = new Set()
	let squares = 0
	for (const [x1, y1] of trees) {
		for (const [x2, y2] of trees) {
			if (x1 === x2 && y1 === y2) continue
			const deltaX = x2 - x1
			const deltaY = y2 - y1
			const x3 = x2 - deltaY
			const y3 = y2 + deltaX
			if (x3 < 0 || x3 >= map[0].length) continue
			if (y3 < 0 || y3 >= map.length) continue
			if (map[y3][x3] === '.') continue
			const x4 = x3 - deltaX
			const y4 = y3 - deltaY
			if (x4 < 0 || x4 >= map[0].length) continue
			if (y4 < 0 || y4 >= map.length) continue
			if (map[y4][x4] === '.') continue
			const squareHash = [
				[x1, y1].join(':'),
				[x2, y2].join(':'),
				[x3, y3].join(':'),
				[x4, y4].join(':'),
			]
				.sort()
				.join(',')
			if (foundSquares.has(squareHash)) continue
			foundSquares.add(squareHash)
			squares++
		}
	}
	return squares
}

export const part2Examples: Example[] = [
	[
		`.#...
....#
.....
#....
...#.`,
		'1',
	],
]
