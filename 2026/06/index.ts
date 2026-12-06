import {
	addXY,
	createEmptyMap,
	diffXY,
	getNeighbors,
	toGrid,
	toXY,
	type XY,
} from '../util.ts'

const parseInput = (input: string) => {
	return input
		.trim()
		.split('\n')
		.map((line) => {
			const [from, to] = line.split('-')
			return {
				from,
				to: to.split(','),
			}
		})
}

type LightMap = Map<string, Set<string>>

function buildLightMap(parsed: ReturnType<typeof parseInput>) {
	const lightMap: LightMap = new Map()
	for (const { from, to } of parsed) {
		if (!lightMap.has(from)) {
			lightMap.set(from, new Set())
		}
		for (const t of to) {
			lightMap.get(from)!.add(t)
			if (!lightMap.has(t)) {
				lightMap.set(t, new Set())
			}
			lightMap.get(t)!.add(from)
		}
	}
	return lightMap
}

function distanceToNearestEdge(map: LightMap, start: string, furthest: number) {
	const openLights: [string, number][] = [[start, 0]]
	const closedLights: Set<string> = new Set()
	while (openLights.length > 0) {
		const [from, distance] = openLights.shift()!
		closedLights.add(from)
		const toLights = map.get(from)!
		for (const to of toLights) {
			if (map.get(to)!.size === 3) return distance + 1
			const cached = cache.get(to)
			if (cached && distance + cached > furthest) {
				closedLights.add(to)
				continue
			}
			if (closedLights.has(to)) continue
			if (openLights.find((o) => o[0] === to)) continue
			openLights.push([to, distance + 1])
		}
	}
	return Infinity
}

function getCenterLight(map: LightMap) {
	cache.clear()
	let furthest: [string, number] = ['', 0]
	for (const [light, connections] of map) {
		if (connections.size === 4) {
			const nearestEdge = distanceToNearestEdge(map, light, furthest[1])
			cache.set(light, nearestEdge)
			if (nearestEdge > furthest[1]) {
				furthest = [light, nearestEdge]
			}
		}
	}
	return furthest[0]
}

const cache: Map<string, number> = new Map()

export const getPart1Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const parsed = parseInput(input)
	const lightMap = buildLightMap(parsed)
	const centerLight = getCenterLight(lightMap)
	return centerLight
}

export const part1Examples: Example[] = [
	[
		`7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`,
		'6',
	],
]

function crawlPossibilities(map: LightMap, possibilityMap: Set<string>[][], start: XY) {
	const mapSize = possibilityMap.length
	const openGrids: string[] = [toGrid(...start)]
	const closedGrids: Set<string> = new Set()
	while (openGrids.length > 0) {
		const grid = openGrids.shift()!
		closedGrids.add(grid)
		const [x, y] = toXY(grid)
		const possibleNeighbors: Set<string> = new Set()
		const possibleHere = possibilityMap[y][x]
		for (const possible of possibleHere) {
			const neighbors = map.get(possible)!
			for (const n of neighbors) {
				possibleNeighbors.add(n)
			}
		}
		const neighbors = getNeighbors(x, y, 4)
		for (const [nX, nY] of neighbors) {
			if (nX < 0 || nY < 0 || nX >= mapSize || nY >= mapSize) continue
			const nGrid = toGrid(nX, nY)
			if (openGrids.includes(nGrid) || closedGrids.has(nGrid)) continue
			const nSet = possibilityMap[nY][nX]
			const nSetSize = nSet.size
			const newSet = nSet.intersection(new Set(possibleNeighbors))
			if (newSet.size < nSetSize) {
				if (newSet.size === 0) return false
				possibilityMap[nY][nX] = newSet
				openGrids.push(nGrid)
			}
		}
	}
}

function possibilitySize(possibilityMap: Set<string>[][]) {
	let count = 0
	for (const row of possibilityMap) {
		for (const x of row) {
			count += x.size
		}
	}
	return count
}

function clonePossibilityMap(possibilityMap: Set<string>[][]) {
	return possibilityMap.map((row) => row.map((set) => new Set(set)))
}

function tryAllCrawls(map: LightMap, possibilityMap: Set<string>[][]) {
	while (true) {
		let possibilityTotal = possibilitySize(possibilityMap)
		for (let x = 0; x < possibilityMap.length; x++) {
			for (let y = 0; y < possibilityMap.length; y++) {
				const canCrawl = crawlPossibilities(map, possibilityMap, [x, y])
				if (canCrawl === false) return false
			}
		}
		const newTotal = possibilitySize(possibilityMap)
		if (newTotal === possibilityTotal) break
		if (newTotal === map.size) return true // All possibility sets reduced to 1
	}
}

function getLightXY(possibilityMap: Set<string>[][], light: string): XY {
	for (let x = 0; x < possibilityMap.length; x++) {
		for (let y = 0; y < possibilityMap.length; y++) {
			if (possibilityMap[y][x].has(light)) return [x, y]
		}
	}
	throw 'not found'
}

export const getPart2Answer: Answer = (input, example = false) => {
	if (example) return 0
	const parsed = parseInput(input)
	const lightMap = buildLightMap(parsed)
	const centerLight = getCenterLight(lightMap)
	const mapSize = Math.sqrt(lightMap.size)
	const possibilityMap = createEmptyMap<Set<string>>(mapSize)
	const allLights = [...lightMap].map(([from]) => from)
	const edgeLights = [...lightMap].filter(([, to]) => to.size === 3).map(([from]) => from)
	const cornerLights = [...lightMap]
		.filter(([, to]) => to.size === 2)
		.map(([from]) => from)
	const innerLights = allLights.filter(
		(l) => !edgeLights.includes(l) && !cornerLights.includes(l) && l !== centerLight
	)
	// Build map with each grid containing a Set of possible lights
	for (let x = 0; x < mapSize; x++) {
		for (let y = 0; y < mapSize; y++) {
			if ((x === 0 || x === mapSize - 1) && (y === 0 || y === mapSize - 1)) {
				possibilityMap[y][x] = new Set(cornerLights)
			} else if (x === 0 || x === mapSize - 1 || y === 0 || y === mapSize - 1) {
				possibilityMap[y][x] = new Set(edgeLights)
			} else {
				possibilityMap[y][x] = new Set(innerLights)
			}
		}
	}
	const center = Math.floor(mapSize / 2)
	possibilityMap[center][center] = new Set([centerLight])
	tryAllCrawls(lightMap, possibilityMap) // Initial possibility narrowing without guesswork
	// Build a list of all possible corner configurations (I should write a function for this)
	const cornerPossibilities: string[][] = []
	for (const c1 of cornerLights) {
		for (const c2 of cornerLights) {
			if (c2 === c1) continue
			for (const c3 of cornerLights) {
				if (c3 === c1) continue
				if (c3 === c2) continue
				for (const c4 of cornerLights) {
					if (c4 === c1) continue
					if (c4 === c2) continue
					if (c4 === c3) continue
					cornerPossibilities.push([c1, c2, c3, c4])
				}
			}
		}
	}
	for (const corners of cornerPossibilities) {
		const clonedPossibilityMap = clonePossibilityMap(possibilityMap)
		clonedPossibilityMap[0][0] = new Set([corners[0]])
		clonedPossibilityMap[0][mapSize - 1] = new Set([corners[1]])
		clonedPossibilityMap[mapSize - 1][0] = new Set([corners[2]])
		clonedPossibilityMap[mapSize - 1][mapSize - 1] = new Set([corners[3]])
		const valid = tryAllCrawls(lightMap, clonedPossibilityMap)
		if (valid) {
			// Check orientation of known lights
			const light1 = getLightXY(clonedPossibilityMap, '1')
			const light2 = getLightXY(clonedPossibilityMap, '2')
			const light3 = getLightXY(clonedPossibilityMap, '3')
			if (
				light1[0] < light3[0] &&
				light1[0] > light2[0] &&
				light1[1] < light2[1] &&
				light1[1] < light3[1]
			) {
				// Calculate coordinate offsets from puzzle
				const offset = diffXY([47, 30], light1)
				const light2026 = getLightXY(clonedPossibilityMap, '2026')
				const answer = addXY(light2026, offset)
				return answer.join(',')
			}
		}
	}
	throw 'no solution found'
}

export const part2Examples: Example[] = []
