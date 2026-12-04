const parseInput = (input: string) => {
	return input.trim().split('\n')
	// .map((v) => +v)
}

function testInstructions(instructions: string, barcode: string) {
	if (instructions.length === 0) return false
	const repeatCount = Math.ceil(barcode.length / instructions.length)
	let repeated = instructions.repeat(repeatCount)
	repeated = repeated.substring(0, barcode.length)
	for (let i = 0; i < repeated.length; i++) {
		if (barcode[i] !== '?' && repeated[i] !== barcode[i]) {
			return false
		}
	}
	return true
}

function tryNextChar(
	barcode: string,
	colors: string[],
	instructions: string,
	nextIndex: number
) {
	if (instructions.length === barcode.length) {
		return instructions.length
	}
	if (testInstructions(instructions, barcode)) {
		return instructions.length
	}
	const char = barcode[nextIndex]
	if (char === '?') {
		let best = Infinity
		for (const color of colors) {
			const result = tryNextChar(barcode, colors, instructions + color, nextIndex + 1)
			if (result < best) {
				best = result
			}
		}
		return best
	} else {
		return tryNextChar(barcode, colors, instructions + char, nextIndex + 1)
	}
}

export const getPart1Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const barcodes = parseInput(input)
	let totalInstructions = 0
	for (const barcode of barcodes) {
		const colors = new Set([...barcode])
		colors.delete('?')
		if (colors.size <= 1) {
			totalInstructions++
			continue
		}
		const best = tryNextChar(barcode, [...colors], '', 0)
		totalInstructions += best
	}
	return totalInstructions
}

export const part1Examples: Example[] = [
	[
		`rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`,
		'16',
	],
]

function testPattern(barcode: string, pattern: string) {
	const repeats = Math.ceil(barcode.length / pattern.length)
	const lockedColors = [...pattern]
	for (let i = 0; i < repeats; i++) {
		for (let p = 0; p < pattern.length; p++) {
			const bChar = barcode[i * pattern.length + p]
			if (bChar === '?') continue // any char fine
			if (!bChar) continue // out of chars
			const pChar = pattern[p]
			if (pChar === '?') {
				const lockedChar = lockedColors[p]
				if (lockedChar === '?') {
					lockedColors[p] = bChar // set locked color
				} else if (lockedChar === bChar) {
					continue // ok
				} else {
					return false // fail
				}
			} else {
				if (bChar === pChar) continue // ok
				return false // fail
			}
		}
	}
	return true
}

export const getPart2Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const barcode = parseInput(input).join('')
	for (let i = 1; i <= barcode.length; i++) {
		const pattern = barcode.substring(0, i)
		const viable = testPattern(barcode, pattern)
		if (viable) {
			return pattern.length
		}
	}
	throw 'no solution found'
}

export const part2Examples: Example[] = [
	[
		`rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`,
		'16',
	],
]
