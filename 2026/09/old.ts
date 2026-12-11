import {
	createEmptyMap,
	getNeighbors,
	inBounds,
	printMap,
	toGrid,
	toXY,
	DIRS,
	type Direction,
	type XY,
	addXY,
	flipDir,
} from '../util.ts'

type Trace = '|' | '-' | 'F' | '7' | 'L' | 'J'
type Tile = '#' | Trace | '.'
type Board = Tile[][]
type ConnectionValue = -1 | 0 | 1
type Connection = [
	up: ConnectionValue,
	right: ConnectionValue,
	down: ConnectionValue,
	left: ConnectionValue,
]

const parseInput = (input: string) => {
	return input
		.trim()
		.split('\n')
		.map((line) => line.split('') as Tile[])
}

const TRACES: Record<Trace, Connection> = {
	'|': [1, -1, 1, -1],
	'-': [-1, 1, -1, 1],
	'F': [-1, 1, 1, -1],
	'7': [-1, -1, 1, 1],
	'L': [1, 1, -1, -1],
	'J': [1, -1, -1, 1],
}
const TRACE_VALUES: Record<Trace, number> = {
	'|': 2,
	'-': 3,
	'F': 5,
	'7': 7,
	'L': 11,
	'J': 13,
}

const flipConnection = (connection: Connection) =>
	[connection[2], connection[3], connection[0], connection[1]] as Connection

function calculateConnection(board: Board, x: number, y: number) {
	const neighbors = getNeighbors(x, y, 4)
	const connection: Connection = [0, 0, 0, 0]
	for (let n = 0; n < 4; n++) {
		const nxy = neighbors[n]
		if (!inBounds(nxy, board)) {
			connection[n] = -1
			continue
		}
		const [nx, ny] = nxy
		const nCell = board[ny][nx]
		if (nCell === '#') {
			connection[n] = -1
			continue
		}
		if (nCell === '.') continue
		const nConnection = TRACES[nCell]
		const flipped = flipConnection(nConnection)
		connection[n] = flipped[n]
	}
	return connection
}

function findTrace(connection: Connection) {
	const closed = connection.filter((v) => v === -1).length
	const open = connection.filter((v) => v === 1).length
	if (closed < 2 && open < 2) return false
	for (const trace of Object.keys(TRACES)) {
		const tc = TRACES[trace as Trace]
		let compatible = true
		for (let d = 0; d < 4; d++) {
			const target = connection[d]
			if (Math.abs(target - tc[d]) === 2) {
				compatible = false
				break
			}
		}
		if (compatible) return trace as Trace
	}
	return false
}

function validateConnection(connection: Connection) {
	const closed = connection.filter((v) => v === -1).length
	if (closed > 2) return false
	const open = connection.filter((v) => v === 1).length
	if (open > 2) return false
	return true
}

function repairKnownTraces(board: Board) {
	let repairs = 0
	while (true) {
		let progress = false
		for (let y = 0; y < board.length; y++) {
			const row = board[y]
			for (let x = 0; x < row.length; x++) {
				const cell = row[x]
				if (cell !== '.') continue
				const connection = calculateConnection(board, x, y)
				const validConnection = validateConnection(connection)
				if (!validConnection) throw 'no'
				const newTrace = findTrace(connection)
				if (newTrace) {
					progress = true
					row[x] = newTrace
					repairs++
				}
			}
		}
		if (!progress) break
	}
	return repairs
}

function getBoardValue(board: Board) {
	let totalValue = 0
	for (let y = 0; y < board.length; y++) {
		const row = board[y]
		for (let x = 0; x < row.length; x++) {
			const cell = row[x]
			const value = TRACE_VALUES[cell as Trace]
			if (!value) continue
			const pFactor = 1 + y + x * 1000
			totalValue += value * pFactor
		}
	}
	return totalValue
}

export const getPart1Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const parsed = parseInput(input)
	repairKnownTraces(parsed)
	const totalValue = getBoardValue(parsed)
	return totalValue
}

export const part1Examples: Example[] = [
	[
		`...#..
......
F...F.
L..7..
......
...#..`,
		'290521',
	],
	[
		`F-7
|#|
L-J`,
		'50104',
	],
	[
		`..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`,
		'1853455',
	],
]

function getNextRegionTile(board: UnknownBoard, region: XY[]) {
	for (const [x, y] of region) {
		if (typeof board[y][x] !== 'string') return [board[y][x], [x, y]] as [Trace[], XY]
	}
}

const cloneBoard = <T extends any[][]>(board: T) => board.map((row) => [...row]) as T

function getPossibleTraces(connection: Connection) {
	const possible: Trace[] = []
	for (const trace of Object.keys(TRACES)) {
		const tc = TRACES[trace as Trace]
		let valid = true
		for (let d = 0; d < 4; d++) {
			const target = connection[d]
			const variance = Math.abs(target - tc[d])
			if (variance === 2) {
				valid = false
				break
			}
		}
		if (valid) possible.push(trace as Trace)
	}
	return possible
}

type UnknownBoard = (Trace | '#' | Trace[])[][]
function getUnknownBoard(board: Board): UnknownBoard {
	return board.map((row, y) =>
		row.map((cell, x) => {
			if (cell === '.') return getPossibleTraces(calculateConnection(board, x, y))
			return cell
		})
	)
}

function getPossibleTracesWithUnknowns(board: UnknownBoard, x: number, y: number) {
	const neighbors = getNeighbors(x, y, 4)
	const possibleConnectionValues: Array<Set<ConnectionValue>> = [
		new Set(),
		new Set(),
		new Set(),
		new Set(),
	]
	for (let n = 0; n < 4; n++) {
		const nxy = neighbors[n]
		if (!inBounds(nxy, board)) {
			possibleConnectionValues[n].add(-1)
		} else {
			const [nx, ny] = nxy
			const nCell = board[ny][nx]
			if (nCell === '#') {
				possibleConnectionValues[n].add(-1)
			} else if (typeof nCell !== 'string') {
				for (const nTrace of nCell) {
					const nConnection = TRACES[nTrace]
					const flipped = flipConnection(nConnection)
					possibleConnectionValues[n].add(flipped[n])
				}
			} else {
				const nConnection = TRACES[nCell]
				const flipped = flipConnection(nConnection)
				possibleConnectionValues[n].add(flipped[n])
			}
		}
	}
	const traces: Set<Trace> = new Set()
	for (const p1 of possibleConnectionValues[0]) {
		for (const p2 of possibleConnectionValues[1]) {
			for (const p3 of possibleConnectionValues[2]) {
				for (const p4 of possibleConnectionValues[3]) {
					const connection: Connection = [p1, p2, p3, p4]
					const valid = validateConnection(connection)
					if (!valid) continue
					const trace = findTrace(connection)
					if (!trace) continue
					traces.add(trace)
					if (traces.size === 2) return [...traces]
				}
			}
		}
	}
	return [...traces]
}

function repairRegion(board: UnknownBoard, region: XY[]) {
	while (true) {
		let progress = false
		const unknownTiles = []
		for (const [x, y] of region) {
			const cell = board[y][x]
			if (typeof cell === 'string') continue
			const possibleTraces = getPossibleTracesWithUnknowns(board, x, y)
			if (possibleTraces.length === 0) return 'impossible'
			if (possibleTraces.length > 1) {
				unknownTiles.push([x, y] as XY)
				continue
			}
			const trace = possibleTraces[0]
			board[y][x] = trace
			progress = true
		}
		if (unknownTiles.length === 0 || !progress) return unknownTiles
	}
}

function guessRegionPossibilities(board: UnknownBoard, region: XY[]) {
	const nextUnknownTile = getNextRegionTile(board, region)!
	const [possibleTraces, [nx, ny]] = nextUnknownTile
	const possible: [UnknownBoard, XY[]][] = []
	for (const pTrace of possibleTraces) {
		const clone = cloneBoard(board)
		clone[ny][nx] = pTrace
		const result = repairRegion(clone, region)
		if (result === 'impossible') continue
		// if (result === 'repaired') return { repaired: clone as (Trace | '#')[][] }
		possible.push([clone, result])
	}
	return possible
}

function testContinuity(board: (Trace | '#')[][]) {
	const visited = board.map((row) => row.map((c) => (c === '#' ? 1 : 0)))
	let dir = -1
	let tx = 0
	let ty = 0
	while (true) {
		if (visited[ty][tx] === 1) break // looped back to start
		visited[ty][tx] = 1
		const trace = board[ty][tx] as Trace
		const connection = TRACES[trace]
		for (let d = 0; d < 4; d++) {
			if (d !== (dir + 2) % 4 && connection[d] === 1) {
				dir = d
				if (d === 0) ty--
				else if (d === 1) tx++
				else if (d === 2) ty++
				else if (d === 3) tx--
				break
			}
		}
	}
	for (const row of visited) {
		for (const cell of row) {
			if (cell === 0) return false
		}
	}
	return true
}

function findRegions(board: Board) {
	const visited: Set<string> = new Set()
	const regions: XY[][] = []
	for (let y = 0; y < board.length; y++) {
		const row = board[y]
		for (let x = 0; x < row.length; x++) {
			const cell = row[x]
			if (cell !== '.') continue
			const grid = toGrid(x, y)
			if (visited.has(grid)) continue
			const region: Set<string> = new Set()
			const open: string[] = [grid]
			while (open.length > 0) {
				const next = open.pop()!
				region.add(next)
				visited.add(next)
				const [x, y] = toXY(next)
				const neighbors = getNeighbors(x, y, 4)
				for (const [nx, ny] of neighbors) {
					if (!inBounds([nx, ny], board)) continue
					if (board[ny][nx] !== '.') continue
					const nGrid = toGrid(nx, ny)
					if (region.has(nGrid) || open.includes(nGrid)) continue
					open.push(nGrid)
				}
			}
			regions.push([...region].map((grid) => toXY(grid)))
		}
	}
	return regions
}

function regionHasLoops(board: Board, region: XY[]) {
	const regionGrids = new Set(region.map(([x, y]) => toGrid(x, y)))
	// const log = region.length === 6
	for (const [x, y] of region) {
		const visited: Set<string> = new Set()
		let dir = -1
		let tx = x
		let ty = y
		// if (log) console.log('starting at', tx, ty)
		while (true) {
			const tGrid = toGrid(tx, ty)
			// if (log) console.log('crawling', tx, ty, 'dir', dir)
			if (visited.has(tGrid)) {
				// loop detected
				// if (log) console.log('visited!')
				return true
			}
			if (!regionGrids.has(tGrid)) {
				// out of region
				break
			}
			visited.add(tGrid)
			const trace = board[ty][tx] as Trace
			const connection = TRACES[trace]
			for (let d = 0; d < 4; d++) {
				if (d !== (dir + 2) % 4 && connection[d] === 1) {
					if (d === 0) ty--
					else if (d === 1) tx++
					else if (d === 2) ty++
					else if (d === 3) tx--
					dir = d
					break
				}
			}
		}
	}
	return false
}

function getRegionSolutions(board: UnknownBoard, region: XY[]) {
	const regionSolutions: Board[] = []
	const possibleBoards: [UnknownBoard, XY[]][] = [[board, [[0, 0]]]]
	while (possibleBoards.length > 0) {
		const [nextBoard, unknowns] = possibleBoards.pop()!
		const newPossibilities = guessRegionPossibilities(nextBoard, region)
		for (const newPossibility of newPossibilities) {
			if (newPossibility[1].length === 0) {
				// all tiles in region solved, add if has no loops
				const hasLoops = regionHasLoops(newPossibility[0] as Board, region)
				// if (region.length === 6 && hasLoops) {
				// 	// console.log('solved region, has loops?', hasLoops)
				// 	// console.log('region has loops?!')
				// 	// printRegion(newPossibility[0], region)
				// }
				if (!hasLoops) regionSolutions.push(newPossibility[0] as Board)
			} else {
				possibleBoards.push(newPossibility)
			}
		}
	}
	return regionSolutions
}

function printRegion(board: Board | UnknownBoard, region: XY[]) {
	let minX = Infinity
	let minY = Infinity
	let maxX = 0
	let maxY = 0
	for (const [x, y] of region) {
		if (x < minX) minX = x
		if (y < minY) minY = y
		if (x > maxX) maxX = x
		if (y > maxY) maxY = y
	}
	const size = Math.max(maxX - minX + 3, maxY - minY + 3)
	const map = createEmptyMap(size)
	for (let x = minX - 1; x <= maxX + 1; x++) {
		for (let y = minY - 1; y <= maxY + 1; y++) {
			if (!inBounds([x, y], board)) continue
			const mapX = 1 + x - minX
			const mapY = 1 + y - minY
			const cell = board[y][x]
			const printed = typeof cell !== 'string' ? '.' : cell
			map[mapY][mapX] = printed
		}
	}
	console.log(minX, minY)
	printMap(map)
	console.log('')
}

type RegionPatch = [XY, Trace][]

export const getPart2AnswerOld: Answer = (input, example = false) => {
	if (example) return 0
	const board = parseInput(input)
	repairKnownTraces(board)
	const regions = findRegions(board)
	console.log('found', regions.length, 'regions')
	const possibilityBoard = getUnknownBoard(board)
	let totalPossibilities = 1
	const regionPatches: RegionPatch[][] = []
	for (const region of regions) {
		if (region.length > 52) console.log(region.length, region)
		// get all possibilities for region
		const regionSolutions = getRegionSolutions(possibilityBoard, region)
		if (regionSolutions.length === 0) throw 'invalid region'
		totalPossibilities *= regionSolutions.length
		const patches: RegionPatch[] = []
		for (const solution of regionSolutions) {
			patches.push(region.map((xy) => [xy, solution[xy[1]][xy[0]] as Trace]))
		}
		regionPatches.push(patches)
	}
	console.log('total possibilities', totalPossibilities)
	console.log(
		regions.length,
		regionPatches.map((p) => [p.length, p[0].length])
	)
	// test all combinations of regions

	throw '!'
}

const TRACE_NEXT_DIRS: Record<Trace, (Direction | -1)[]> = {
	'|': [0, -1, 2, -1],
	'-': [-1, 1, -1, 3],
	'F': [1, -1, -1, 2],
	'7': [3, 2, -1, -1],
	'L': [-1, -1, 1, 0],
	'J': [-1, 0, 3, -1],
}
const TRACE_EXITS_BITWISE: Record<Trace, number> = {
	'|': 0b0101,
	'-': 0b1010,
	'F': 0b0110,
	'7': 0b1100,
	'L': 0b0011,
	'J': 0b1001,
}
const flipTraceBits = (bits: number) => (bits >> 2) + ((bits & 0b11) << 2)
const TRACE_ENTRIES_BITWISE = Object.fromEntries(
	Object.entries(TRACE_EXITS_BITWISE).map(([trace, bits]) => [trace, flipTraceBits(bits)])
) as Record<Trace, number>
const TRACE_FROM_EXIT_BITS = Object.fromEntries(
	Object.entries(TRACE_EXITS_BITWISE).map(([trace, bits]) => [bits, trace])
) as Record<number, Trace>
const DIR_FROM_BIT: Record<number, Direction> = {
	0b0001: 0,
	0b0010: 0,
	0b0100: 0,
	0b1000: 0,
}
const TRACES_FOR_DIR = [
	'|F7'.split('') as Trace[],
	'-7J'.split('') as Trace[],
	'|LJ'.split('') as Trace[],
	'-7J'.split('') as Trace[],
]

function rebuildShortcuts(board: Board) {
	shortcuts.clear()
	for (let y = 0; y < board.length; y++) {
		const row = board[y]
		for (let x = 0; x < row.length; x++) {
			const tile = row[x]
			if (tile === '.' || tile === '#') continue
			const traceBits = TRACE_EXITS_BITWISE[tile]
			for (let d = 0; d < 4; d++) {
				const dBit = 1 << d
				if ((dBit & traceBits) !== dBit) continue
				const [nx, ny] = moveInDir(x, y, d as Direction)
				if (board[ny][nx] !== '.') continue
				const enterDir = flipDir(d as Direction)
				// if (x === 3 && y === 3) console.log(nx, ny, d, enterDir)
				getPathEnd(board, [x, y], enterDir)
			}
		}
	}
}

function getPathEnd(board: Board, start: XY, enterDir: Direction) {
	let [x, y] = start
	// if (startGrid === '3:3') console.log('3:3 enterDir', enterDir)
	const startKey = toGrid(x, y) + ':' + enterDir
	const shortcut = shortcuts.get(startKey)
	if (shortcut) return shortcut
	const startCell = board[y][x]
	let dir = TRACE_NEXT_DIRS[startCell as Trace][enterDir] as Direction
	while (true) {
		const [nx, ny] = addXY([x, y], DIRS[dir])
		const cell = board[ny][nx]
		if (cell === '.') {
			// if (endGrid === '3:3') console.log('3:3 end dir', dir)
			const end: [XY, Direction] = [[x, y], dir]
			const endKey = toGrid(x, y) + ':' + flipDir(dir)
			// if (endGrid === '3:3') console.log('3:3 end key', endGrid)
			// if (endGrid === '3:3') console.log('3:3 end key', endGrid)
			shortcuts.set(startKey, end)
			// if (endGrid === '3:3') console.log(startKey, end)
			shortcuts.set(endKey, [start, flipDir(enterDir)])
			// if (endGrid === '3:3') console.log(endKey, [startGrid, start, flipDir(enterDir)])
			return end
		}
		x = nx
		y = ny
		dir = TRACE_NEXT_DIRS[cell as Trace][dir] as Direction
	}
}

const moveInDir = (x: number, y: number, dir: Direction) =>
	[
		[x, y - 1],
		[x + 1, y],
		[x, y + 1],
		[x - 1, y],
	][dir] as XY

function getValidTraces(board: Board, x: number, y: number, enterDir: Direction) {
	const logIt = x === 1 && y === 1
	// if (logIt) console.log('getting valid traces for', x, y, enterDir)
	const flippedEntryDir = flipDir(enterDir)
	const flippedEntryBit = 1 << flippedEntryDir
	const validTraces: Trace[] = []
	for (let d = 0; d < 4; d++) {
		if (d === flippedEntryDir) continue
		const exitBits = flippedEntryBit + (1 << d)
		const trace = TRACE_FROM_EXIT_BITS[exitBits]
		// if (logIt) console.log('checking dir', d, 'trace', trace)
		const [nx, ny] = moveInDir(x, y, d as Direction)
		if (nx < 0 || ny < 0 || nx >= board.length || ny >= board.length) continue
		const cell = board[ny][nx]
		if (cell === '.') {
			// if (logIt) console.log('open cell')
			validTraces.push(trace)
		} else {
			// if (logIt) console.log('existing trace', cell)
			const traceEntryBits = TRACE_ENTRIES_BITWISE[cell as Trace]
			if (traceEntryBits & (1 << d)) {
				// if (logIt) console.log('can enter this trace, no other option')
				// if there is an entry here, there is only one valid trace
				return [trace]
			}
		}
	}
	return validTraces
}

function tryNextTrace(
	board: Board,
	fromX: number,
	fromY: number,
	dir: Direction,
	repaired: string[],
	start: XY,
	unknowns: number
) {
	const [x, y] = moveInDir(fromX, fromY, dir)
	const grid = toGrid(x, y)
	if (board[y][x] !== '.') return false // looped
	const validTraces = getValidTraces(board, x, y, dir)
	for (const trace of validTraces) {
		const nextDir = TRACE_NEXT_DIRS[trace][dir] as Direction
		let [nx, ny] = moveInDir(x, y, nextDir)
		if (nx < 0 || ny < 0 || nx >= board.length || ny >= board.length) continue
		const nextCell = board[ny][nx]
		if (nextCell === '#') continue
		if (nextCell !== '.') {
			const startKey = toGrid(nx, ny) + ':' + nextDir
			const shortcut = shortcuts.get(startKey)
			if (shortcut) {
				const [[sx, sy], exitDir] = shortcut
				board[y][x] = trace
				repaired.push(grid)
				if (sx === start[0] && sy === start[1] && repaired.length === unknowns) {
					return true // finished!
				}
				const valid = tryNextTrace(board, sx, sy, exitDir, repaired, start, unknowns)
				if (valid) return true
				else {
					// undo move
					board[y][x] = '.'
					repaired.pop()
				}
			} else {
				// can't go this way
				continue
			}
		} else {
			// at a "."
			board[y][x] = trace
			repaired.push(grid)
			const valid = tryNextTrace(board, x, y, nextDir, repaired, start, unknowns)
			if (valid) return true
			else {
				// undo move
				board[y][x] = '.'
				repaired.pop()
			}
		}
	}
	return false
}

function repairWithLoopChecks(board: Board) {
	let repairs = 0
	while (true) {
		let progress = false
		const exits = [...shortcuts.values()]
		for (const [[x, y], dir] of exits) {
			const [ex, ey] = moveInDir(x, y, dir)
			let validTraces = getValidTraces(board, ex, ey, dir)
			// if (ex === 0 && ey === 2) console.log(validTraces)
			if (validTraces.length === 1) {
				const trace = validTraces[0]
				board[ey][ex] = trace
				repairs++
				progress = true
				shortcuts.clear() // TODO: only clear changed shortcut
				rebuildShortcuts(board)
				break
			}
			const invalidTraces: Trace[] = []
			for (const trace of validTraces) {
				// if (ex === 0 && ey === 2) console.log('checking', trace)
				const nextDir = TRACE_NEXT_DIRS[trace][dir] as Direction
				const [nx, ny] = moveInDir(ex, ey, nextDir)
				const nextValidTraces = getValidTraces(board, nx, ny, nextDir)
				if (nextValidTraces.length === 1) {
					const finalTrace = nextValidTraces[0]
					const finalDir = TRACE_NEXT_DIRS[finalTrace][nextDir] as Direction
					const [fx, fy] = moveInDir(nx, ny, finalDir)
					const shortcut = shortcuts.get(`${fx}:${fy}:${finalDir}`)
					if (shortcut && shortcut[0][0] === x && shortcut[0][1] === y) {
						invalidTraces.push(trace)
					}
				}
			}
			validTraces = validTraces.filter((t) => !invalidTraces.includes(t))
			if (validTraces.length === 1) {
				const trace = validTraces[0]
				board[ey][ex] = trace
				repairs++
				progress = true
				shortcuts.clear() // TODO: only clear changed shortcut
				rebuildShortcuts(board)
				break
			}
		}
		if (!progress) break
	}
	return repairs
}

function countUnknowns(board: Board) {
	let unknowns = 0
	for (const row of board) {
		for (const cell of row) {
			if (cell === '.') unknowns++
		}
	}
	return unknowns
}

const shortcuts: Map<string, [XY, Direction]> = new Map()

export const getPart2Answer: Answer = (input, example = false) => {
	// if (!example) return 0
	const board = parseInput(input)
	while (true) {
		let progress = false
		const easyRepairs = repairKnownTraces(board)
		if (easyRepairs > 0) {
			progress = true
			rebuildShortcuts(board)
		}
		const trickyRepairs = repairWithLoopChecks(board)
		if (trickyRepairs) {
			progress = true
			rebuildShortcuts(board)
		}
		if (!progress) break
	}
	if (example) printMap(board)
	// shortcuts.clear()
	// rebuildShortcuts(board)
	const unknowns = countUnknowns(board)
	// console.log('begin', x, y, dir)
	if (unknowns > 0) {
		const [[x, y], dir] = [...shortcuts.values()][0]
		console.log('trying to fix', unknowns, 'unknowns')
		tryNextTrace(board, x, y, dir, [], [x, y], unknowns)
	}
	// printMap(board)
	const boardValue = getBoardValue(board)
	// console.log(boardValue)
	// 8747940836 too low
	return boardValue
}
export const part2Examples: Example[] = [
	[part1Examples[0][0], '662985'],
	[part1Examples[2][0], '2663193'],
]
