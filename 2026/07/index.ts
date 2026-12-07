import { addXY, diffXY, type XY } from '../util.ts'
import { init } from 'z3-solver'

type Clue = { xy: XY } | { a: string; b: string } | { xyRel: XY; from: string }
type CluesByLocation = Map<string, Clue[]>

const parseInput = (input: string) => {
	const clues: CluesByLocation = new Map()
	input
		.trim()
		.split('\n')
		.forEach((line) => {
			if (line.includes(' is at ')) {
				const location = line.split(' ')[0]
				const xy = line
					.split(' ')[3]
					.split(',')
					.map((v) => +v) as XY
				const existingClue = clues.get(location)
				if (existingClue) {
					existingClue.push({ xy })
				} else {
					clues.set(location, [{ xy }])
				}
			} else if (line.includes(' is between ')) {
				const words = line.split(' ')
				const location = words[0]
				const a = words[3]
				const b = words[5]
				const existingClue = clues.get(location)
				if (existingClue) {
					existingClue.push({ a, b })
				} else {
					clues.set(location, [{ a, b }])
				}
			} else {
				const words = line.split(' ')
				const location = words[0]
				const from = words[4]
				const xyRel = words[2]
					.replaceAll('+', '')
					.split(',')
					.map((v) => +v) as XY
				const existingClue = clues.get(location)
				if (existingClue) {
					existingClue.push({ xyRel, from })
				} else {
					clues.set(location, [{ xyRel, from }])
				}
			}
		})
	return clues
}

function createMap(clues: CluesByLocation) {
	const map: Map<string, XY> = new Map()
	while (true) {
		let newInfo = 0
		for (const [location, clueArr] of clues) {
			for (const clue of clueArr) {
				if ('xy' in clue) {
					if (!map.has(location)) newInfo++
					map.set(location, clue.xy)
				} else if ('a' in clue) {
					const aXY = map.get(clue.a)
					const bXY = map.get(clue.b)
					const locXY = map.get(location)
					if (aXY && bXY) {
						if (!locXY) newInfo++
						map.set(location, [(aXY[0] + bXY[0]) / 2, (aXY[1] + bXY[1]) / 2])
					}
					if (bXY && locXY) {
						if (!aXY) newInfo++
						const delta = diffXY(locXY, bXY)
						map.set(clue.a, addXY(locXY, delta))
					}
					if (aXY && locXY) {
						if (!bXY) newInfo++
						const delta = diffXY(locXY, aXY)
						map.set(clue.b, addXY(locXY, delta))
					}
				} else if ('from' in clue) {
					const fromXY = map.get(clue.from)
					if (fromXY) {
						if (!map.has(location)) newInfo++
						map.set(location, addXY(fromXY, clue.xyRel))
					}
					if (map.has(location)) {
						if (!fromXY) newInfo++
						map.set(clue.from, diffXY(map.get(location)!, clue.xyRel))
					}
				}
			}
		}
		if (newInfo === 0) break
	}
	return map
}

export const getPart1Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const clues = parseInput(input)
	const map = createMap(clues)
	const answer = map.get('SHOVEL')!.join(',')
	return answer
}

export const part1Examples: Example[] = [
	[
		`A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`,
		'10185,13797',
	],
]

async function solveWithZ3(clues: CluesByLocation) {
	const { Context } = await init()
	const { Solver, Real } = new Context('main')
	const solver = new Solver()
	for (const [location, clueArr] of clues) {
		for (const clue of clueArr) {
			const xConst = Real.const(`${location}:X`)
			const yConst = Real.const(`${location}:Y`)
			if ('xy' in clue) {
				solver.add(xConst.eq(clue.xy[0]))
				solver.add(yConst.eq(clue.xy[1]))
			} else if ('a' in clue) {
				solver.add(
					xConst.mul(2).eq(Real.const(`${clue.a}:X`).add(Real.const(`${clue.b}:X`)))
				)
				solver.add(
					yConst.mul(2).eq(Real.const(`${clue.a}:Y`).add(Real.const(`${clue.b}:Y`)))
				)
			} else {
				solver.add(xConst.eq(Real.const(`${clue.from}:X`).add(clue.xyRel[0])))
				solver.add(yConst.eq(Real.const(`${clue.from}:Y`).add(clue.xyRel[1])))
			}
		}
	}
	await solver.check()
	const model = solver.model()
	const x = parseInt(`${model.eval(Real.const('X:X'))}`)
	const y = parseInt(`${model.eval(Real.const('X:Y'))}`)
	return `${x},${y}`
}

export const getPart2Answer: Answer = async (input, example = false) => {
	const clues = parseInput(input)
	const answer = await solveWithZ3(clues)
	return answer
}

export const part2Examples: Example[] = []
