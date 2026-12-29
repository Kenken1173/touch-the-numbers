import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';
import type { GridSize, WrongTapFeedback } from '../game/types';

interface GameBoardProps {
  size: GridSize;
  numbers: number[];
  isHidden: boolean;
  clearedNumbers: ReadonlySet<number>;
  wrongFeedback: WrongTapFeedback | null;
  onTileTap: (tileNumber: number) => void;
  overlay?: ReactNode;
}

export function GameBoard({
  size,
  numbers,
  isHidden,
  clearedNumbers,
  wrongFeedback,
  onTileTap,
  overlay,
}: GameBoardProps) {
  const total = size * size;
  const displayItems = isHidden ? Array.from({ length: total }, (_, idx) => -(idx + 1)) : numbers;

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>, num: number) => {
    if (isHidden) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    event.preventDefault();
    onTileTap(num);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, num: number) => {
    if (isHidden) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onTileTap(num);
    }
  };

  return (
    <div className="board-well">
      <div
        className="board-grid"
        data-size={size}
        style={{
          gridTemplateColumns: `repeat(${size}, 1fr)`,
          gridTemplateRows: `repeat(${size}, 1fr)`,
        }}
        role="grid"
        aria-label={`${size}×${size}の数字盤面`}
      >
        {displayItems.map((num) => {
          const isCleared = !isHidden && clearedNumbers.has(num);
          const isWrong = !isHidden && wrongFeedback?.tileNumber === num;
          const tileKey = isWrong ? `${num}-w-${wrongFeedback.seq}` : String(num);

          return (
            <div className="key-slot" key={tileKey} role="gridcell">
              <button
                type="button"
                className={[
                  'key-cap',
                  'num-font',
                  isHidden ? 'hidden-face' : '',
                  isCleared ? 'cleared' : '',
                  isWrong ? 'wrong' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                disabled={isHidden || isCleared}
                tabIndex={isHidden || isCleared ? -1 : 0}
                aria-label={isHidden ? '待機中のマス' : `数字 ${num}`}
                onPointerDown={(e) => handlePointerDown(e, num)}
                onKeyDown={(e) => handleKeyDown(e, num)}
              >
                {isHidden ? '' : num}
              </button>
            </div>
          );
        })}
      </div>
      {overlay}
    </div>
  );
}
