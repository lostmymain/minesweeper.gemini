
import React, { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { Settings } from 'lucide-react';
import { 
  createGrid, 
  placeMines, 
  revealCell, 
  CellData, 
  GameStatus, 
  DIFFICULTIES, 
  DifficultyKey 
} from './utils/gameLogic';
import Cell from './components/Cell';
import { cn } from './utils/cn';

const App: React.FC = () => {
  const [difficulty, setDifficulty] = useState<DifficultyKey>('easy');
  const [grid, setGrid] = useState<CellData[][]>([]);
  const [status, setStatus] = useState<GameStatus>('ready');
  const [mineCount, setMineCount] = useState(0);
  const [timer, setTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [flags, setFlags] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [isVibrationEnabled, setIsVibrationEnabled] = useState(true);
  const [isBossMode, setIsBossMode] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsBossMode(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const initGame = useCallback(() => {
    const { rows, cols, mines } = DIFFICULTIES[difficulty];
    setGrid(createGrid(rows, cols));
    setStatus('ready');
    setMineCount(mines);
    setFlags(0);
    setTimer(0);
    setTimerActive(false);
  }, [difficulty]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (timerActive && status === 'playing') {
      interval = setInterval(() => {
        setTimer(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, status]);

  const vibrate = (pattern: number | number[]) => {
    if (isVibrationEnabled && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  };

  const handleCellClick = (x: number, y: number) => {
    if (status === 'won' || status === 'lost') return;

    let currentGrid = [...grid];
    if (status === 'ready') {
      currentGrid = placeMines(grid, mineCount, { x, y });
      setStatus('playing');
      setTimerActive(true);
      vibrate(50);
    }

    if (currentGrid[y][x].status === 'flagged') return;

    if (currentGrid[y][x].isMine) {
      // Game Over
      const revealedGrid = currentGrid.map(row => 
        row.map(cell => ({
          ...cell,
          status: cell.isMine ? 'revealed' : cell.status
        }))
      ) as CellData[][];
      setGrid(revealedGrid);
      setStatus('lost');
      setTimerActive(false);
      vibrate([100, 50, 100]);
      return;
    }

    const nextGrid = revealCell(currentGrid, x, y);
    setGrid(nextGrid);
    checkWin(nextGrid);
  };

  const handleContextMenu = (x: number, y: number) => {
    if (status === 'won' || status === 'lost' || status === 'ready') return;

    const newGrid = [...grid.map(row => [...row])];
    const cell = newGrid[y][x];

    if (cell.status === 'revealed') return;

    if (cell.status === 'flagged') {
      cell.status = 'hidden';
      setFlags(f => f - 1);
      vibrate(30);
    } else {
      cell.status = 'flagged';
      setFlags(f => f + 1);
      vibrate(60);
    }

    setGrid(newGrid);
  };

  const checkWin = (currentGrid: CellData[][]) => {
    const { rows, cols, mines } = DIFFICULTIES[difficulty];
    let revealedCount = 0;

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        if (currentGrid[y][x].status === 'revealed') revealedCount++;
      }
    }

    if (revealedCount === rows * cols - mines) {
      setStatus('won');
      setTimerActive(false);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
      vibrate([50, 50, 50, 50, 200]);
    }
  };

  const getStatusEmoji = () => {
    switch (status) {
      case 'ready': return '😎';
      case 'playing': return '🤔';
      case 'won': return '🥳';
      case 'lost': return '😵';
      default: return '🙂';
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'won': return 'КРАСАВА! ТЫ ГЕНИЙ! 🏆';
      case 'lost': return 'ЛОООХ! ПОДОРВАЛСЯ! 😂';
      case 'playing': return 'Не накосячь...';
      default: return 'Готов к разминированию?';
    }
  };

  if (isBossMode) {
    return (
      <div className="min-h-screen bg-white text-black p-8 font-serif overflow-auto">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl border-b border-gray-300 pb-2 mb-4">История возникновения информатики</h1>
          <p className="mb-4 italic">Материал из Википедии — свободной энциклопедии</p>
          <div className="float-right bg-gray-100 border border-gray-300 p-4 ml-4 mb-4 w-64 text-sm">
            <div className="font-bold text-center border-b border-gray-300 mb-2 pb-2">Информатика</div>
            <div className="bg-gray-200 h-40 mb-2 flex items-center justify-center text-gray-400 italic">Схема вычислений</div>
            <p><strong>Отрасль:</strong> Техническая</p>
            <p><strong>Предмет:</strong> Информация</p>
          </div>
          <p className="mb-4">
            Информатика (фр. Informatique; англ. Computer science) — наука о методах и процессах сбора, хранения, обработки, передачи, анализа и оценки информации с применением компьютерных технологий, обеспечивающих возможность её использования для принятия решений.
          </p>
          <p className="mb-4">
            Включает дисциплины, относящиеся к обработке информации в компьютерах и вычислительных сетях: как абстрактные, такие как анализ алгоритмов, так и конкретные, например, разработка языков программирования и протоколов передачи данных.
          </p>
          <p className="mt-8 text-gray-400 text-xs">Жми Esc чтобы вернуться к учебе ;)</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center p-4 font-mono">
      <header className="w-full max-w-md mb-6 flex flex-col items-center">
        <h1 className="text-4xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-red-500 italic">
          SAPPER PRO
        </h1>
        <p className="text-slate-400 text-sm uppercase tracking-widest">School Edition v1.0</p>
      </header>

      <main className="bg-slate-800 p-4 rounded-xl shadow-2xl border-4 border-slate-700 w-full max-w-fit mx-auto overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-4 bg-slate-900 p-3 rounded-lg border-2 border-slate-700 shadow-inner">
          <div className="flex flex-col items-center w-16">
            <span className="text-xs text-red-500 font-bold mb-1">MINES</span>
            <div className="bg-black text-red-500 text-2xl px-2 py-1 rounded border border-red-900/50 font-digital">
              {String(mineCount - flags).padStart(3, '0')}
            </div>
          </div>

          <button 
            onClick={initGame}
            className="w-12 h-12 flex items-center justify-center bg-slate-700 hover:bg-slate-600 rounded-full border-2 border-slate-500 active:scale-95 transition-transform text-3xl"
          >
            {getStatusEmoji()}
          </button>

          <div className="flex flex-col items-center w-16">
            <span className="text-xs text-red-500 font-bold mb-1">TIME</span>
            <div className="bg-black text-red-500 text-2xl px-2 py-1 rounded border border-red-900/50 font-digital">
              {String(Math.min(timer, 999)).padStart(3, '0')}
            </div>
          </div>
        </div>

        {/* Status Message */}
        <div className="text-center mb-4 h-6 text-sm font-bold text-yellow-500 animate-pulse">
          {getStatusMessage()}
        </div>

        {/* Game Grid */}
        <div 
          onContextMenu={(e) => e.preventDefault()}
          className="grid gap-0 bg-slate-400 p-1 border-4 border-slate-600 rounded shadow-lg overflow-auto max-w-full"
          style={{ 
            gridTemplateColumns: `repeat(${DIFFICULTIES[difficulty].cols}, minmax(0, 1fr))`,
            width: 'fit-content'
          }}
        >
          {grid.map((row, y) => (
            row.map((cell, x) => (
              <Cell 
                key={`${x}-${y}`} 
                cell={cell} 
                onClick={handleCellClick} 
                onContextMenu={handleContextMenu}
                gameOver={status === 'lost'}
              />
            ))
          ))}
        </div>

        {/* Controls */}
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {Object.keys(DIFFICULTIES).map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d as DifficultyKey)}
              className={cn(
                "px-3 py-1 rounded text-xs font-bold uppercase border-2 transition-all",
                difficulty === d 
                  ? "bg-yellow-500 border-yellow-400 text-slate-900" 
                  : "bg-slate-700 border-slate-600 text-slate-400 hover:bg-slate-600"
              )}
            >
              {d}
            </button>
          ))}
        </div>
      </main>

      <footer className="mt-8 flex flex-col items-center gap-4 w-full max-w-md">
        <div className="flex gap-4">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white"
          >
            <Settings size={24} />
          </button>
          <button 
            className="flex items-center gap-2 bg-green-600 hover:bg-green-500 px-6 py-2 rounded-full font-bold shadow-lg active:scale-95 transition-all"
            onClick={() => {
              const text = `Я заспидранил Сапера за ${timer} сек на ${difficulty}! Попробуй и ты!`;
              navigator.clipboard.writeText(text);
              alert('Результат скопирован! Скидывай пацанам в ВК/ТГ!');
            }}
          >
            ПОНТАНУТЬСЯ
          </button>
        </div>
        <p className="text-[10px] text-slate-500 bg-slate-800/50 px-2 py-1 rounded">
          СОВЕТ: Жми <strong>ESC</strong> если идет препод!
        </p>

        {showSettings && (
          <div className="w-full bg-slate-800 p-4 rounded-xl border border-slate-700 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <h3 className="text-lg font-bold mb-4 border-b border-slate-700 pb-2">Настройки</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span>Вибрация (телефон)</span>
                <input 
                  type="checkbox" 
                  checked={isVibrationEnabled} 
                  onChange={(e) => setIsVibrationEnabled(e.target.checked)}
                  className="w-5 h-5 accent-yellow-500"
                />
              </div>
              <div className="text-[10px] text-slate-500 leading-tight">
                * Чтобы флагнуть на телефоне - зажми палец на клетке.<br/>
                * Чтобы флагнуть на ПК - жми правой кнопкой мыши.
              </div>
            </div>
          </div>
        )}

        <div className="text-slate-600 text-xs text-center">
          Разработано специально для самых четких саперов.<br/>
          Сделано на уроках информатики (наверное).
        </div>
      </footer>
    </div>
  );
};

export default App;
