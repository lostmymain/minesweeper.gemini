
import React, { useRef } from 'react';
import { Flag, Bomb } from 'lucide-react';
import { CellData } from '../utils/gameLogic';
import { cn } from '../utils/cn';

interface CellProps {
  cell: CellData;
  onClick: (x: number, y: number) => void;
  onContextMenu: (x: number, y: number) => void;
  gameOver: boolean;
}

const Cell: React.FC<CellProps> = ({ cell, onClick, onContextMenu, gameOver }) => {
  const { status, isMine, neighborCount, x, y } = cell;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTouchStart = () => {
    timerRef.current = setTimeout(() => {
      onContextMenu(x, y);
      timerRef.current = null;
    }, 500); // 500ms for long press
  };

  const handleTouchEnd = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const getNumberColor = (count: number) => {
    switch (count) {
      case 1: return 'text-blue-500';
      case 2: return 'text-green-500';
      case 3: return 'text-red-500';
      case 4: return 'text-purple-600';
      case 5: return 'text-red-800';
      case 6: return 'text-teal-600';
      case 7: return 'text-black';
      case 8: return 'text-gray-600';
      default: return 'text-transparent';
    }
  };

  const isRevealed = status === 'revealed';
  const isFlagged = status === 'flagged';

  return (
    <div
      onClick={() => onClick(x, y)}
      onContextMenu={(e) => {
        e.preventDefault();
        onContextMenu(x, y);
      }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={cn(
        "w-8 h-8 md:w-10 md:h-10 border flex items-center justify-center text-lg font-bold cursor-pointer transition-all duration-75 select-none",
        !isRevealed && "bg-slate-200 border-t-white border-l-white border-r-slate-400 border-b-slate-400 active:bg-slate-300",
        isRevealed && !isMine && "bg-slate-100 border-slate-300 shadow-inner",
        isRevealed && isMine && "bg-red-500 border-red-600",
        gameOver && isMine && !isRevealed && "bg-red-200"
      )}
    >
      {isRevealed ? (
        isMine ? (
          <Bomb size={20} className="text-white fill-black" />
        ) : (
          neighborCount > 0 && <span className={getNumberColor(neighborCount)}>{neighborCount}</span>
        )
      ) : (
        isFlagged && <Flag size={18} className="text-red-600 fill-red-600" />
      )}
      {gameOver && !isRevealed && isMine && !isFlagged && (
        <Bomb size={18} className="text-slate-600 opacity-50" />
      )}
    </div>
  );
};

export default Cell;
