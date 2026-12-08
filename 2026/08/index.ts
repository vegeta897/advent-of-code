const parseInput = (input: string) => {
	const [seedLine, startLine, lengthLine] = input.trim().split('\n')
	return {
		seed: seedLine.split(' ')[1],
		start: +startLine.split(' ')[2],
		length: +lengthLine.split(' ')[2],
	}
}

export const getPart1Answer: Answer = (input, example = false) => {
	// if(!example) return 0
	const { seed, start, length } = parseInput(input)
	let text = seed
	let i = 1
	while (true) {
		const copy = text.substring(i - 1, i - 1 + i)
		text += copy.split('').reverse().join('')
		if (text.length >= start - 1 + length) {
			return text.substring(start - 1, start - 1 + length)
		}
		i++
	}
}

export const part1Examples: Example[] = [
	[
		`Seed: abcde
Password start: 60
Password length: 8`,
		'dceacbed',
	],
]

type Pointer = [actual: number, at: number]

function findPointerForChar(charIndex: number, pointers: Pointer[]) {
	return pointers.find((p) => p[0] + p[1] >= charIndex)
}

function followPointer(charIndex: number, pointers: Pointer[]) {
	const nextPointer = findPointerForChar(charIndex, pointers)!
	const offset = nextPointer[1] - (charIndex - nextPointer[0])
	const nextCharIndex = nextPointer[1] + offset
	return nextCharIndex
}

export const getPart2Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const { seed, start: originalStart, length } = parseInput(input)
	const offset = 100_000_000_000_000
	const start = originalStart + offset
	let i = 1
	const pointers: Pointer[] = []
	let totalLength = seed.length
	while (true) {
		pointers.push([totalLength, i - 1])
		totalLength += i
		if (totalLength >= start - 1 + length) {
			let answer = ''
			for (let i = 0; i < length; i++) {
				const charIndex = start - 1 + i
				let nextIndex = charIndex
				while (true) {
					nextIndex = followPointer(nextIndex, pointers)
					if (nextIndex < seed.length) {
						answer += seed[nextIndex]
						break
					}
				}
			}
			return answer
		}
		i++
	}
}

export const part2Examples: Example[] = [[part1Examples[0][0], 'edebcaac']]
