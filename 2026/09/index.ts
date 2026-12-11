import {
	getNeighbors,
	inBounds,
	toGrid,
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
				getPathEnd(board, [x, y], enterDir)
			}
		}
	}
}

function getPathEnd(board: Board, start: XY, enterDir: Direction) {
	let [x, y] = start
	const startKey = toGrid(x, y) + ':' + enterDir
	const shortcut = shortcuts.get(startKey)
	if (shortcut) return shortcut
	const startCell = board[y][x]
	let dir = TRACE_NEXT_DIRS[startCell as Trace][enterDir] as Direction
	while (true) {
		const [nx, ny] = addXY([x, y], DIRS[dir])
		const cell = board[ny][nx]
		if (cell === '.') {
			const end: [XY, Direction] = [[x, y], dir]
			const endKey = toGrid(x, y) + ':' + flipDir(dir)
			shortcuts.set(startKey, end)
			shortcuts.set(endKey, [start, flipDir(enterDir)])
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
	const flippedEntryDir = flipDir(enterDir)
	const flippedEntryBit = 1 << flippedEntryDir
	const validTraces: Trace[] = []
	for (let d = 0; d < 4; d++) {
		if (d === flippedEntryDir) continue
		const exitBits = flippedEntryBit + (1 << d)
		const trace = TRACE_FROM_EXIT_BITS[exitBits]
		const [nx, ny] = moveInDir(x, y, d as Direction)
		if (nx < 0 || ny < 0 || nx >= board.length || ny >= board.length) continue
		const cell = board[ny][nx]
		if (cell === '.') {
			validTraces.push(trace)
		} else {
			const traceEntryBits = TRACE_ENTRIES_BITWISE[cell as Trace]
			if (traceEntryBits & (1 << d)) return [trace]
		}
	}
	return validTraces
}

function repairWithLoopChecks(board: Board) {
	let repairs = 0
	while (true) {
		let progress = false
		const exits = [...shortcuts.values()]
		for (const [[x, y], dir] of exits) {
			const [ex, ey] = moveInDir(x, y, dir)
			let validTraces = getValidTraces(board, ex, ey, dir)
			if (validTraces.length === 1) {
				const trace = validTraces[0]
				board[ey][ex] = trace
				repairs++
				progress = true
				rebuildShortcuts(board) // overkill but whatever
				break
			}
			const invalidTraces: Trace[] = []
			for (const trace of validTraces) {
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
				rebuildShortcuts(board)
				break
			}
		}
		if (!progress) break
	}
	return repairs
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
	const boardValue = getBoardValue(board)
	return boardValue
}
export const part2Examples: Example[] = [
	[part1Examples[0][0], '662985'],
	[part1Examples[2][0], '2663193'],
]
