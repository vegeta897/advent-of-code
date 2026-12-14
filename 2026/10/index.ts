import {
	addXY,
	type Direction,
	DIRS,
	getNeighbors,
	inBounds,
	printMap,
	toGrid,
	toXY,
	type XY,
} from '../util.ts'

const parseInput = (input: string) => {
	const regions: Region[] = []
	input
		.trim()
		.split('\n\n')
		.forEach((block) => {
			const robots: XY[] = []
			const map = block.split('\n').map((line, y) =>
				line.split('').map((char, x) => {
					if (char === '@') {
						robots.push([x, y])
						return '.'
					} else return char as 'S' | '#' | '.'
				})
			)
			regions.push({ map, robots })
		})
	return regions
}

type Region = {
	robots: XY[]
	map: ('S' | '#' | '.')[][]
}

function findShelter(regionMap: Region['map'], robot: XY) {
	const width = regionMap[0].length
	const height = regionMap.length
	const openGrids: [string, number][] = [[toGrid(...robot), 0]]
	const closedGrids: Set<string> = new Set()
	while (openGrids.length > 0) {
		const [grid, distance] = openGrids.shift()!
		closedGrids.add(grid)
		const [x, y] = toXY(grid)
		const neighbors = getNeighbors(x, y, 4)
		for (const [nx, ny] of neighbors) {
			if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue
			if (regionMap[ny][nx] === 'S') return distance + 1
			if (regionMap[ny][nx] === '#') continue
			const nGrid = toGrid(nx, ny)
			if (openGrids.find(([g]) => g === nGrid) || closedGrids.has(nGrid)) continue
			openGrids.push([nGrid, distance + 1])
		}
	}
	throw 'shelter not found'
}

export const getPart1Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const regions = parseInput(input)
	let answer = 1
	for (const region of regions) {
		let regionTotal = 0
		for (const robot of region.robots) {
			const instructions = findShelter(region.map, robot)
			regionTotal += instructions
		}
		answer *= regionTotal
	}
	return answer
}

export const part1Examples: Example[] = [
	[
		`###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################`,
		'48384',
	],
]

function getOpenDirs(regionMap: Region['map'], [x, y]: XY) {
	let openDirs = 0
	const neighbors = getNeighbors(x, y, 4)
	for (let n = 0; n < neighbors.length; n++) {
		const [nx, ny] = neighbors[n]
		if (regionMap[ny][nx] !== '#') openDirs += 1 << n
	}
	return openDirs
}

const DIR_LETTERS = 'URDL'

function getRobotScores(robots: XY[], scoreMap: number[][]) {
	let total = 0
	for (const [x, y] of robots) {
		total += scoreMap[y][x]
	}
	return total * 0.8 // sweet-spot weight found by experimenting
}

function getNewStatesForDir(
	regionMap: Region['map'],
	scoreMap: number[][],
	robots: XY[],
	dir: Direction
) {
	const move = DIRS[dir]
	let instructions = ''
	const movingRobots = [...robots]
	const openDirs = robots.map((xy) => getOpenDirs(regionMap, xy))
	const states: State[] = []
	while (true) {
		instructions += DIR_LETTERS[dir]
		let anyMoved = false
		let newDirsFound = false
		for (let r = 0; r < movingRobots.length; r++) {
			const robot = movingRobots[r]
			const movedTo = addXY(robot, move)
			const cell = regionMap[movedTo[1]][movedTo[0]]
			if (cell === '#') continue
			anyMoved = true
			movingRobots[r] = movedTo
			const newOpenDirs = getOpenDirs(regionMap, movedTo)
			if (newOpenDirs !== openDirs[r]) {
				newDirsFound = true
				openDirs[r] = newOpenDirs
			}
		}
		const score = getRobotScores(movingRobots, scoreMap)
		const state: State = [[...movingRobots], instructions, score]
		if (!anyMoved) {
			instructions = instructions.substring(0, instructions.length - 1)
			if (instructions.length === 0) break
			if (states.length === 0 || states.at(-1)![1] !== instructions) {
				states.push(state)
			}
			break
		} else if (newDirsFound) {
			states.push(state)
		}
	}
	return states
}

const getRobotsKey = (robots: XY[]) => robots.map((r) => toGrid(...r)).join('|')

type State = [robots: XY[], instructions: string, score: number]

function createScoreMap(region: Region) {
	const shelterY = region.map.length - 2
	const shelterXYs = region.map[shelterY]
		.map((c, x) => (c === 'S' ? [x, shelterY] : 0))
		.filter((g) => g) as XY[]
	const scoreMap = region.map.map((row) => row.map(() => -1))
	const open = shelterXYs.map((xy) => [xy, 0]) as [XY, number][]
	while (open.length > 0) {
		const [[x, y], distance] = open.pop()!
		scoreMap[y][x] = distance
		const neighbors = getNeighbors(x, y, 4)
		for (const [nx, ny] of neighbors) {
			if (!inBounds([nx, ny], region.map)) continue
			if (region.map[ny][nx] === '#') continue
			if (scoreMap[ny][nx] >= 0) continue
			open.push([[nx, ny], distance + 1])
		}
	}
	// printMap(scoreMap, (v) => (v < 0 ? ' ' : v.toString(36)[0]))
	return scoreMap
}

function getMinimumDistanceToGoal(robots: XY[], scoreMap: number[][]) {
	let minimum = 0
	for (const [x, y] of robots) {
		const score = scoreMap[y][x]
		if (score > minimum) minimum = score
	}
	return minimum
}

export const getPart2Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const regions = parseInput(input)
	let answer = 1
	for (const region of regions) {
		const regionNumber = regions.indexOf(region) + 1
		const scoreMap = createScoreMap(region)
		const distanceCache: Map<string, number> = new Map([[getRobotsKey(region.robots), 0]])
		let states: State[] = [[region.robots, '', getRobotScores(region.robots, scoreMap)]]
		let best = 0
		while (states.length > 0) {
			const [bots, path] = states.pop()!
			const lastDir = DIR_LETTERS.indexOf(path.at(-1)!)
			for (let d = 0; d < 4; d++) {
				if (d === lastDir) continue
				const newStates = getNewStatesForDir(region.map, scoreMap, bots, d as Direction)
				for (const newState of newStates) {
					const newPath = path + newState[1]
					if (newState[2] === 0) {
						if (best === 0 || newPath.length < best) {
							best = newPath.length
						}
						break // rest of newStates are longer, so don't bother checking
					}
					newState[1] = newPath
					if (best > 0) {
						if (newPath.length + 1 >= best) continue
						const minimumToGoal = getMinimumDistanceToGoal(newState[0], scoreMap)
						if (newPath.length + minimumToGoal >= best) continue
					}
					const robotsKey = getRobotsKey(newState[0])
					const cachedDistance = distanceCache.get(robotsKey)
					if (cachedDistance && cachedDistance <= newPath.length) continue
					distanceCache.set(robotsKey, newPath.length)
					let added = false
					// insert based on path length + score
					for (let i = states.length - 1; i >= 0; i--) {
						if (newState[1].length + newState[2] <= states[i][1].length + states[i][2]) {
							states.splice(i + 1, 0, newState)
							added = true
							break
						}
					}
					if (!added) states.unshift(newState)
				}
			}
		}
		if (best) {
			answer *= best
		} else throw `region #${regionNumber} failed`
	}
	return answer
}

export const part2Examples: Example[] = [[part1Examples[0][0], `${21 * 16 * 34}`]]
