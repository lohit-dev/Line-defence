import type { GameState, Position } from '../../../shared/types/game';
import { useParticles } from '../../hooks/useParticles';
import { useEffect, useRef } from 'react';

interface GameBoardProps {
  gameState: GameState;
  onStartDraw: (pos: Position) => void;
  onMoveDraw: (pos: Position) => void;
  onEndDraw: () => void;
  currentDrag: { start: Position; current: Position } | null;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  onStartDraw,
  onMoveDraw,
  onEndDraw,
  currentDrag,
}) => {
  const boardRef = useRef<HTMLDivElement>(null);
  const { particles, spawnExplosion } = useParticles();
  const prevEnemiesRef = useRef<Map<string, Position>>(new Map());

  useEffect(() => {
    const currentEnemiesMap = new Map(gameState.enemies.map((e) => [e.id, e.position]));
    const prevEnemiesMap = prevEnemiesRef.current;

    prevEnemiesMap.forEach((pos, id) => {
      if (!currentEnemiesMap.has(id)) {
        spawnExplosion(pos, '#ef4444');
      }
    });

    prevEnemiesRef.current = currentEnemiesMap;
  }, [gameState.enemies, spawnExplosion]);

  // Helper to convert Mouse/Touch event to Game Coordinates (0-100)
  const getCoordinates = (
    e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent
  ): Position | null => {
    if (!boardRef.current) return null;
    const rect = boardRef.current.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches && e.touches.length > 0) {
      const touch = e.touches[0];
      if (touch) {
        clientX = touch.clientX;
        clientY = touch.clientY;
      }
    } else if ('clientX' in e) {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    } else {
      return null;
    }

    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    return {
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    };
  };

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    const pos = getCoordinates(e);
    if (pos) onStartDraw(pos);
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!currentDrag) return;
    const pos = getCoordinates(e);
    if (pos) onMoveDraw(pos);
  };

  const handleMouseUp = () => {
    if (currentDrag) onEndDraw();
  };

  // Attach global mousesup to catch drags that end outside the board
  useEffect(() => {
    const globalUp = () => {
      if (currentDrag) onEndDraw();
    };
    window.addEventListener('mouseup', globalUp);
    window.addEventListener('touchend', globalUp);
    return () => {
      window.removeEventListener('mouseup', globalUp);
      window.removeEventListener('touchend', globalUp);
    };
  }, [currentDrag, onEndDraw]);

  return (
    <div
      ref={boardRef}
      className="relative w-full h-full bg-[#0f172a] select-none cursor-crosshair touch-none overflow-hidden"
      onMouseDown={handleMouseDown}
      onTouchStart={handleMouseDown}
      onMouseMove={handleMouseMove}
      onTouchMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 50% 50%, #1e293b 0%, #0f172a 100%)',
        }}
      >
        <div className="absolute top-[10%] left-[20%] w-1 h-1 bg-white rounded-full opacity-40" />
        <div className="absolute top-[30%] left-[60%] w-[2px] h-[2px] bg-cyan-400 rounded-full opacity-60" />
        <div className="absolute top-[70%] left-[40%] w-[3px] h-[3px] bg-blue-300 rounded-full opacity-50" />
        <div className="absolute top-[80%] left-[80%] w-1 h-1 bg-white rounded-full opacity-30" />
        <div className="absolute top-[20%] left-[90%] w-[2px] h-[2px] bg-purple-400 rounded-full opacity-50" />
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
      </div>

      {gameState.enemies.map((enemy) => (
        <div
          key={enemy.id}
          className={`absolute w-[5%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-75 shadow-lg
            ${
              enemy.type === 'tank'
                ? 'bg-slate-700 scale-125 border-2 border-slate-900'
                : enemy.type === 'sprinter'
                  ? 'bg-yellow-500 scale-75'
                  : 'bg-emerald-600'
            }`}
          style={{
            left: `${enemy.position.x}%`,
            top: `${enemy.position.y}%`,
          }}
        >
          <div className="absolute top-[20%] left-[20%] w-[20%] aspect-square bg-white rounded-full">
            <div className="absolute top-[30%] left-[40%] w-[40%] aspect-square bg-black rounded-full" />
          </div>
          <div className="absolute top-[20%] right-[20%] w-[20%] aspect-square bg-white rounded-full">
            <div className="absolute top-[30%] right-[40%] w-[40%] aspect-square bg-black rounded-full" />
          </div>
        </div>
      ))}

      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {gameState.lines.map((line) => (
          <line
            key={line.id}
            x1={`${line.start.x}%`}
            y1={`${line.start.y}%`}
            x2={`${line.end.x}%`}
            y2={`${line.end.y}%`}
            stroke="#3b82f6"
            strokeWidth="2"
            className="drop-shadow-[0_0_8px_rgba(59,130,246,0.8)]"
            strokeLinecap="round"
          />
        ))}

        {currentDrag && (
          <line
            x1={`${currentDrag.start.x}%`}
            y1={`${currentDrag.start.y}%`}
            x2={`${currentDrag.current.x}%`}
            y2={`${currentDrag.current.y}%`}
            stroke="#60a5fa"
            strokeWidth="2"
            strokeDasharray="4"
            className="opacity-70 animate-pulse"
          />
        )}
      </svg>

      {gameState.powerUps.map((p) => (
        <div
          key={p.id}
          className={`absolute w-[4%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_10px_currentColor] animate-bounce
            ${p.type === 'freeze' ? 'bg-cyan-400 text-cyan-400' : ''}
            ${p.type === 'nuke' ? 'bg-red-500 text-red-500' : ''}
            ${p.type === 'heal' ? 'bg-green-400 text-green-400' : ''}
          `}
          style={{
            left: `${p.position.x}%`,
            top: `${p.position.y}%`,
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-white">
            {p.type === 'freeze' && '❄️'}
            {p.type === 'nuke' && '💥'}
            {p.type === 'heal' && '💚'}
          </div>
        </div>
      ))}

      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute rounded-full pointer-events-none"
          style={{
            left: `${p.position.x}%`,
            top: `${p.position.y}%`,
            width: `${p.size}%`,
            height: `${p.size}%`,
            backgroundColor: p.color,
            opacity: p.lifetime,
            transform: 'translate(-50%, -50%)',
          }}
        />
      ))}

      <div
        className="absolute w-[8%] aspect-square -translate-x-1/2 -translate-y-1/2 z-10"
        style={{
          left: `${gameState.player.position.x}%`,
          top: `${gameState.player.position.y}%`,
        }}
      >
        <div
          className="absolute inset-0 rounded-full border-2 border-cyan-400 opacity-50 animate-ping"
          style={{
            transform: `scale(${1 + gameState.player.health / 100})`,
            opacity: gameState.player.health / 200,
          }}
        />

        <div className="w-full h-full bg-blue-500 rounded-full border-4 border-white shadow-[0_0_20px_#3b82f6] animate-pulse">
          <div className="absolute inset-0 bg-gradient-to-br from-cyan-300 to-blue-600 opacity-80 rounded-full" />
        </div>
      </div>
    </div>
  );
};
