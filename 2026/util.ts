export type XY = [x: number, y: number]
export const toGrid = (x: number, y: number) => `${x}:${y}`
export const toXY = (grid: string) => grid.split(':').map((v) => +v) as XY

export const DIRS: XY[] = [
	[0, -1],
	[1, 0],
	[0, 1],
	[-1, 0],
]

export type Direction = 0 | 1 | 2 | 3
type DirectionName = 'UP' | 'RIGHT' | 'DOWN' | 'LEFT'

export const DIRECTION: Record<DirectionName, Direction> = {
	UP: 0,
	RIGHT: 1,
	DOWN: 2,
	LEFT: 3,
}

export const flipDir = (dir: Direction) =>
	dir === DIRECTION.UP
		? DIRECTION.DOWN
		: dir === DIRECTION.LEFT
			? DIRECTION.RIGHT
			: dir === DIRECTION.DOWN
				? DIRECTION.UP
				: DIRECTION.LEFT

export const NEIGHBOR_XY_4WAY: XY[] = [
	[0, -1],
	[1, 0],
	[0, 1],
	[-1, 0],
]

export const NEIGHBOR_XY_8WAY: XY[] = [
	...NEIGHBOR_XY_4WAY,
	[1, -1],
	[1, 1],
	[-1, 1],
	[-1, -1],
]

export const getNeighbors = (x: number, y: number, ways: 4 | 8 = 4): XY[] =>
	(ways === 4 ? NEIGHBOR_XY_4WAY : NEIGHBOR_XY_8WAY).map(([nx, ny]) => [x + nx, y + ny])

export const scaleXY = ([x, y]: XY, f: number): XY => [x * f, y * f]
export const addXY = (a: XY, b: XY): XY => [a[0] + b[0], a[1] + b[1]]
export const diffXY = (a: XY, b: XY): XY => [a[0] - b[0], a[1] - b[1]]
export const multiplyXY = (a: XY, b: XY): XY => [a[0] * b[0], a[1] * b[1]]
export const divideXY = (a: XY, b: XY): XY => [a[0] / b[0], a[1] / b[1]]
export const moduloXY = (a: XY, b: XY): XY => [a[0] % b[0], a[1] % b[1]]
export const flipXY = ([x, y]: XY): XY => [-x, -y]
export const equalXY = (a: XY, b: XY) => a[0] === b[0] && a[1] === b[1]
export const manhattanDistance = ([x, y]: XY) => Math.abs(x) + Math.abs(y)

export const rotateXYCW = (x: number, y: number, turns: number): XY => {
	turns %= 4
	if (turns === 0) return [x, y]
	if (turns === 2) return [-x, -y]
	if (turns === 1) return [-y, x]
	return [y, -x]
}

export const inBounds = (position: XY, map: any[][]) =>
	position[0] >= 0 &&
	position[1] >= 0 &&
	position[0] < map[0].length &&
	position[1] < map.length

export const createEmptyMap = <T extends any>(size: number) =>
	new Array(size).fill(0).map(() => []) as T[][]

export const createMapFromFile = <T extends string>(fileText: string) =>
	fileText
		.trim()
		.split('\n')
		.map((line) => line.split('') as T[])

// Rotate map 90 degrees clockwise (works with non-square maps)
export const rotateMap = <T extends any>(map: T[][]) =>
	map[0].map((_, x) => map.map((_, y) => map[map.length - 1 - y][x]))

export const printMap = (map: any[][]) => {
	for (const row of map) {
		console.log(row.join(''))
	}
}

export const arraysEqual = (a: any[], b: any[]) => {
	if (a.length !== b.length) return false
	for (let i = 0; i < a.length; i++) {
		if (a[i] !== b[i]) return false
	}
	return true
}
