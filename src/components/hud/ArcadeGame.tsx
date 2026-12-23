import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { RoomTheme } from '../../data/themes';

interface ArcadeGameProps {
  theme: RoomTheme;
}

const GRID = 18;
const CELL = 20;

type Point = { x: number; y: number };

function randomFood(snake: Point[]): Point {
  while (true) {
    const pt = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
    if (!snake.some((s) => s.x === pt.x && s.y === pt.y)) return pt;
  }
}

export function ArcadeGame({ theme }: ArcadeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem('dveej_arcade_best') || '0');
    } catch {
      return 0;
    }
  });
  const [gameOver, setGameOver] = useState(false);

  const snakeRef = useRef<Point[]>([
    { x: 7, y: 9 },
    { x: 6, y: 9 },
    { x: 5, y: 9 },
  ]);
  const dirRef = useRef<Point>({ x: 1, y: 0 });
  const nextDirRef = useRef<Point>({ x: 1, y: 0 });
  const foodRef = useRef<Point>({ x: 13, y: 9 });
  const scoreRef = useRef(0);
  const gameOverRef = useRef(false);

  const resetGame = useCallback(() => {
    const start: Point[] = [
      { x: 7, y: 9 },
      { x: 6, y: 9 },
      { x: 5, y: 9 },
    ];
    snakeRef.current = start;
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    foodRef.current = randomFood(start);
    scoreRef.current = 0;
    gameOverRef.current = false;
    setScore(0);
    setGameOver(false);
  }, []);

  const changeDirection = useCallback((nx: number, ny: number) => {
    const cur = dirRef.current;
    if (cur.x === -nx && cur.y === -ny) return;
    nextDirRef.current = { x: nx, y: ny };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        changeDirection(0, -1);
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        changeDirection(0, 1);
      } else if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        changeDirection(-1, 0);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        changeDirection(1, 0);
      } else if (e.code === 'Space' && gameOverRef.current) {
        e.preventDefault();
        resetGame();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [changeDirection, resetGame]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (!gameOverRef.current) {
        dirRef.current = nextDirRef.current;
        const head = snakeRef.current[0];
        const next = {
          x: head.x + dirRef.current.x,
          y: head.y + dirRef.current.y,
        };

        const hitWall = next.x < 0 || next.y < 0 || next.x >= GRID || next.y >= GRID;
        const hitSelf = snakeRef.current.some((s) => s.x === next.x && s.y === next.y);

        if (hitWall || hitSelf) {
          gameOverRef.current = true;
          setGameOver(true);
        } else {
          const updated = [next, ...snakeRef.current];
          if (next.x === foodRef.current.x && next.y === foodRef.current.y) {
            scoreRef.current += 10;
            setScore(scoreRef.current);
            setBest((prev) => {
              const high = Math.max(prev, scoreRef.current);
              try {
                localStorage.setItem('dveej_arcade_best', String(high));
              } catch {
                // Ignore storage failure
              }
              return high;
            });
            foodRef.current = randomFood(updated);
          } else {
            updated.pop();
          }
          snakeRef.current = updated;
        }
      }

      // Draw frame
      ctx.fillStyle = '#080910';
      ctx.fillRect(0, 0, GRID * CELL, GRID * CELL);

      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL, 0);
        ctx.lineTo(i * CELL, GRID * CELL);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * CELL);
        ctx.lineTo(GRID * CELL, i * CELL);
        ctx.stroke();
      }

      // Food orb
      ctx.fillStyle = theme.rgbSecondary;
      ctx.shadowColor = theme.rgbSecondary;
      ctx.shadowBlur = 12;
      ctx.fillRect(foodRef.current.x * CELL + 3, foodRef.current.y * CELL + 3, CELL - 6, CELL - 6);
      ctx.shadowBlur = 0;

      // Snake
      snakeRef.current.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? '#ffffff' : theme.rgbPrimary;
        ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
      });
    }, 115);

    return () => window.clearInterval(timer);
  }, [theme.rgbPrimary, theme.rgbSecondary]);

  return (
    <div className="arcade-wrapper">
      <div className="arcade-scoreboard">
        <div>
          <span>SCORE</span>
          <strong>{score}</strong>
        </div>
        <div>
          <span>HIGH SCORE</span>
          <strong>{best}</strong>
        </div>
        <button type="button" className="arcade-reset" onClick={resetGame}>
          <RotateCcw size={14} /> Restart
        </button>
      </div>

      <div className="arcade-screen-frame">
        <canvas
          ref={canvasRef}
          width={GRID * CELL}
          height={GRID * CELL}
          className="arcade-canvas"
        />
        {gameOver && (
          <div className="arcade-gameover">
            <h4>GAME OVER</h4>
            <p>Final Score: {score}</p>
            <button type="button" className="btn-primary" onClick={resetGame}>
              Play Again [Space]
            </button>
          </div>
        )}
      </div>

      <div className="arcade-controls">
        <p className="arcade-tip">Use WASD / Arrow Keys or the pad below to steer Web-Runner.</p>
        <div className="arcade-dpad">
          <div />
          <button type="button" aria-label="Up" onClick={() => changeDirection(0, -1)}>
            <ArrowUp size={16} />
          </button>
          <div />
          <button type="button" aria-label="Left" onClick={() => changeDirection(-1, 0)}>
            <ArrowLeft size={16} />
          </button>
          <button type="button" aria-label="Down" onClick={() => changeDirection(0, 1)}>
            <ArrowDown size={16} />
          </button>
          <button type="button" aria-label="Right" onClick={() => changeDirection(1, 0)}>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
