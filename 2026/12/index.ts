import { type Direction, flipDir, getNeighbors, toXY, type XY } from '../util.ts'

type RecursiveMap = string[][]
type MundaneMap = ('.' | '#')[][]
type Room = { name: string; recursive: RecursiveMap; mundane: MundaneMap }
type XySide = [x: number, y: number, side: Direction]

const toGrid = (...args: any[]) => args.join(':')
const toXySide = (key: string) => key.split(':').map((v) => +v) as XySide

const parseInput = (input: string) => {
	return new Map(
		input
			.trim()
			.split('\n\n\n')
			.map((roomBlock) => {
				const [heading, recursiveBlock, mundaneBlock] = roomBlock.split('\n\n')
				return {
					name: heading.split('"')[1],
					recursive: recursiveBlock.split('\n').map((line) => line.split('')),
					mundane: mundaneBlock.split('\n').map((line) => line.split('')),
				}
			})
			.map((room) => [room.name, room as Room])
	)
}

function getBestMundanePath(map: MundaneMap, start: XY, end: XY) {
	const startGrid = toGrid(...start)
	const closed: Set<string> = new Set([startGrid])
	const open: [string, number][] = [[startGrid, 0]]
	while (open.length > 0) {
		const [grid, distance] = open.pop()!
		const [x, y] = toXY(grid)
		const neighbors = getNeighbors(x, y, 4)
		for (const [nx, ny] of neighbors) {
			const neighborDistance = distance + 1
			if (nx === end[0] && ny === end[1]) return neighborDistance + 1 // extra 1 to exit room
			if (nx < 0 || ny < 0 || nx >= map.length || ny >= map.length) continue
			if (map[ny][nx] === '#') continue
			const nGrid = toGrid(nx, ny)
			if (closed.has(nGrid)) continue
			closed.add(nGrid)
			open.unshift([nGrid, neighborDistance]) // breadth first
		}
	}
	return false // no path
}

function getBestRecursivePath(
	paths: Map<string, RoomPaths>,
	map: RecursiveMap,
	start: XySide,
	end: XySide
) {
	const startKey = toGrid(...start)
	const open: [key: string, visited: string[], distance: number][] = [
		[startKey, [startKey], 0],
	]
	let best: false | number = false
	while (open.length > 0) {
		const [key, trail, distance] = open.pop()!
		const [x, y, side] = toXySide(key)
		const room = map[y][x]
		const roomPaths = paths.get(room)![side]
		const neighbors = getNeighbors(x, y, 4)
		for (let n = 0; n < 4; n++) {
			if (n === side) continue // don't go backwards
			const path = roomPaths[n]
			if (!path) continue
			const [nx, ny] = neighbors[n]
			if (nx < 0 || ny < 0 || nx >= map.length || ny >= map.length) continue
			const neighborDistance = distance + path
			const nEntry = flipDir(n as Direction)
			if (nx === end[0] && ny === end[1]) {
				const nRoom = map[ny][nx]
				const finalLeg = paths.get(nRoom)![nEntry][end[2]]
				if (finalLeg) {
					const fullDistance = neighborDistance + finalLeg
					if (!best || fullDistance < best) best = fullDistance
				}
			}
			const nKey = toGrid(nx, ny, nEntry)
			if (trail.includes(nKey)) continue
			open.push([nKey, [...trail, nKey], neighborDistance])
		}
	}
	return best
}

const SIDES: XY[] = [
	[0.5, 0], // top
	[1, 0.5], // right
	[0.5, 1], // bottom
	[0, 0.5], // left
]

type RoomPaths = (number | false)[][]

export const getPart1Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const rooms = parseInput(input)
	const startRoom = rooms.get('T')!
	const roomSize = startRoom.mundane.length
	const getSideXY = (side: Direction) =>
		[
			...SIDES[side].map((v) => (v < 1 ? Math.floor(v * roomSize) : roomSize - 1)),
			side,
		] as XySide
	const mundanePaths: Map<string, RoomPaths> = new Map()
	rooms.forEach((room) => {
		const byEntrance: (number | false)[][] = new Array(4).fill(0).map(() => [])
		const pathKeys: Set<number> = new Set()
		for (let s = 0; s < 4; s++) {
			for (let e = 0; e < 4; e++) {
				if (e === s) continue
				const pathKey = s > e ? (s << 2) + e : (e << 2) + s
				if (pathKeys.has(pathKey)) continue
				pathKeys.add(pathKey)
				const start = getSideXY(s as Direction).slice(0, 2) as XY
				const end = getSideXY(e as Direction).slice(0, 2) as XY
				const bestPath = getBestMundanePath(room.mundane, start, end)
				byEntrance[s][e] = bestPath
				byEntrance[e][s] = bestPath
			}
		}
		mundanePaths.set(room.name, byEntrance)
	})
	let paths: Map<string, RoomPaths> = mundanePaths
	for (let i = 0; i < 9; i++) {
		const recursivePaths: Map<string, RoomPaths> = new Map()
		rooms.forEach((room) => {
			const byEntrance: (number | false)[][] = new Array(4).fill(0).map(() => [])
			const pathKeys: Set<number> = new Set()
			for (let s = 0; s < 4; s++) {
				for (let e = 0; e < 4; e++) {
					if (e === s) continue
					const pathKey = s > e ? (s << 2) + e : (e << 2) + s
					if (pathKeys.has(pathKey)) continue
					pathKeys.add(pathKey)
					const start = getSideXY(s as Direction)
					const end = getSideXY(e as Direction)
					const bestPath = getBestRecursivePath(paths, room.recursive, start, end)
					byEntrance[s][e] = bestPath
					byEntrance[e][s] = bestPath
				}
			}
			recursivePaths.set(room.name, byEntrance)
		})
		paths = recursivePaths
	}
	const fullPath = (paths.get('T')![3][1] as number) - 1
	return fullPath
}

export const part1Examples: Example[] = [
	[
		`Room "T":

92tt9
2929t
TTt2T
ttt29
99t9t

##.##
##..#
..#..
#...#
##.##


Room "t":

t9tt9
9t2tt
t9t9t
tt22t
9tt29

##.##
##..#
..#..
#..##
##.##


Room "9":

92229
ttt9t
t2ttt
t9t29
9tt9t

##.##
###.#
..#..
#.###
##.##


Room "2":

92299
222t2
222t2
9t222
29229

##.##
#..##
..#..
##..#
##.##`,
		'19472200',
	],
]

export const getPart2Answer: Answer = (input, example = false) => {
	return ''
}

export const part2Examples: Example[] = []
