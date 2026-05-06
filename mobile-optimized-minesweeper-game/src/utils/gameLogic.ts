
export type CellStatus = 'hidden' | 'revealed' | 'flagged';

export interface CellData {
  isMine: boolean;
  neighborCount: number;
  status: CellStatus;
  x: number;
  y: number;
}

export type GameStatus = 'ready' | 'playing' | 'won' | 'lost';

export const DIFFICULTIES = {
  easy: { rows: 9, cols: 9, mines: 10 },
  medium: { rows: 16, cols: 16, mines: 40 },
  hard: { rows: 16, cols: 30, mines: 99 },
  school: { rows: 8, cols: 8, mines: 5 }, // Super easy for quick laughs
};

export type DifficultyKey = keyof typeof DIFFICULTIES;

export function createGrid(rows: number, cols: number): CellData[][] {
  const grid: CellData[][] = [];
  for (let y = 0; y < rows; y++) {
    const row: CellData[] = [];
    for (let x = 0; x < cols; x++) {
      row.push({
        isMine: false,
        neighborCount: 0,
        status: 'hidden',
        x,
        y,
      });
    }
    grid.push(row);
  }
  return grid;
}

export function placeMines(grid: CellData[][], minesCount: number, firstClick: { x: number, y: number }): CellData[][] {
  const rows = grid.length;
  const cols = grid[0].length;
  const newGrid = [...grid.map(row => [...row])];
  let minesPlaced = 0;

  while (minesPlaced < minesCount) {
    const x = Math.floor(Math.random() * cols);
    const y = Math.floor(Math.random() * rows);

    // Don't place mine on first click or its neighbors (to ensure a free opening)
    const isFirstClickOrNeighbor = Math.abs(x - firstClick.x) <= 1 && Math.abs(y - firstClick.y) <= 1;

    if (!newGrid[y][x].isMine && !isFirstClickOrNeighbor) {
      newGrid[y][x].isMine = true;
      minesPlaced++;
    }
  }

  // Calculate neighbor counts
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (!newGrid[y][x].isMine) {
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const ny = y + dy;
            const nx = x + dx;
            if (ny >= 0 && ny < rows && nx >= 0 && nx < cols && newGrid[ny][nx].isMine) {
              count++;
            }
          }
        }
        newGrid[y][x].neighborCount = count;
      }
    }
  }

  return newGrid;
}

export function revealCell(grid: CellData[][], x: number, y: number): CellData[][] {
  if (grid[y][x].status !== 'hidden') return grid;

  const newGrid = [...grid.map(row => [...row])];
  const rows = grid.length;
  const cols = grid[0].length;

  const reveal = (cx: number, cy: number) => {
    if (cx < 0 || cx >= cols || cy < 0 || cy >= rows || newGrid[cy][cx].status !== 'hidden') return;

    newGrid[cy][cx].status = 'revealed';

    if (newGrid[cy][cx].neighborCount === 0 && !newGrid[cy][cx].isMine) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          reveal(cx + dx, cy + dy);
        }
      }
    }
  };

  reveal(x, y);
  return newGrid;
}
