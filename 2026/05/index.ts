const parseInput = (input: string): Operation[] => {
	return input
		.trim()
		.split(' ')
		.map((buttonText): Operation => {
			if (buttonText === '[bksp]') return { type: 'backspace' }
			if (buttonText === '[oct]') return { type: 'oct' }
			const values = [...buttonText.matchAll(/(\d)/g)].map((m) => parseInt(m[0]))
			if (buttonText.includes('*')) return { type: 'multiply', value: values[0] }
			if (buttonText.includes('/')) return { type: 'divide', value: values[0] }
			if (buttonText.includes('->'))
				return { type: 'replace', a: values[0], b: values[1] }
			return { type: 'append', value: values[0] }
		})
}

type Operation =
	| { type: 'append'; value: number }
	| { type: 'multiply'; value: number }
	| {
			type: 'divide'
			value: number
	  }
	| { type: 'replace'; a: number; b: number }
	| {
			type: 'oct'
	  }
	| { type: 'backspace' }

function doOperation(operation: Operation, input: number) {
	switch (operation.type) {
		case 'append':
			return parseInt(`${input === 0 ? '' : input}${operation.value}`)
		case 'multiply':
			return input * operation.value
		case 'divide':
			return Math.floor(input / operation.value)
		case 'replace':
			return parseInt(`${input}`.replaceAll(`${operation.a}`, `${operation.b}`))
		case 'oct':
			return parseInt(input.toString(8))
		case 'backspace':
			return parseInt(`${input}`.substring(0, `${input}`.length - 1) || '0')
	}
}

export const getPart1Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const operations = parseInput(input)
	const numbers: Set<number> = new Set()
	for (const opA of operations) {
		const resultA = doOperation(opA, 0)
		for (const opB of operations) {
			const resultB = doOperation(opB, resultA)
			for (const opC of operations) {
				const resultC = doOperation(opC, resultB)
				numbers.add(resultC)
			}
		}
	}
	let sum = 0
	for (const number of numbers) {
		sum += number
	}
	return sum
}

export const part1Examples: Example[] = [[`[9] [*9] [/2] [1->9] [oct] [bksp]`, '4268']]

const cache: Set<number> = new Set()

function permutate(operations: Operation[], input: number) {
	cache.add(input)
	const newNumbers: Set<number> = new Set()
	for (const op of operations) {
		const result = doOperation(op, input)
		if (result.toString().length > 4) continue
		if (result === input) continue
		if (cache.has(result)) continue
		newNumbers.add(result)
	}
	for (const newNumber of newNumbers) {
		cache.add(newNumber)
		permutate(operations, newNumber)
	}
}

export const getPart2Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	cache.clear()
	const operations = parseInput(input)
	permutate(operations, 0)
	let sum = 0
	for (const number of cache) {
		sum += number
	}
	return sum
}

export const part2Examples: Example[] = [[part1Examples[0][0], '35332647']]
