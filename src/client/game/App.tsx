import { useEffect } from 'react';
import { useGame } from '../hooks/useGame';
import { GameBoard } from './components/GameBoard';

export const App = () => {
  const { gameState, startGame, startDrawing, updateDrawing, endDrawing, currentDrag } = useGame();

  useEffect(() => {
    if (gameState.status === 'idle') {
      startGame();
    }
  }, [gameState.status]);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden touch-none select-none">
      <div className="absolute inset-0 z-0">
        <GameBoard
          gameState={gameState}
          onStartDraw={startDrawing}
          onMoveDraw={updateDrawing}
          onEndDraw={endDrawing}
          currentDrag={currentDrag}
        />
      </div>

      {gameState.status === 'playing' && (
        <div className="absolute inset-0 z-10 pointer-events-none p-6 md:p-10 flex flex-col justify-between">
          {/* Top Row: Score & Stats */}
          <div className="flex justify-between items-start">
            {/* Left: Score/Wave */}
            <div className="flex flex-col gap-1">
              <h1 className="text-xl md:text-2xl font-black bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent uppercase tracking-wider drop-shadow-sm">
                Line Defence
              </h1>
              <div className="flex items-baseline gap-3">
                <span className="text-2xl md:text-3xl text-white font-mono font-bold drop-shadow-md">
                  {Math.floor(gameState.score)}
                </span>
                <span className="text-xs md:text-sm text-slate-400 font-mono">
                  WAVE {gameState.wave}
                </span>
              </div>
            </div>

            {/* Right: Stats Bars */}
            <div className="flex flex-col items-end gap-3 bg-slate-900/40 backdrop-blur-md p-3 rounded-xl border border-white/10 shadow-lg">
              {/* Energy */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] md:text-xs text-blue-400 font-bold tracking-wider">
                  NRG
                </span>
                <div className="w-24 md:w-32 h-2 md:h-2.5 bg-slate-900/80 rounded-full overflow-hidden border border-slate-700">
                  <div
                    className="h-full bg-blue-500 shadow-[0_0_8px_#3b82f6]"
                    style={{
                      width: `${(gameState.player.energy / gameState.player.maxEnergy) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Health */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] md:text-xs text-red-400 font-bold tracking-wider">
                  HP
                </span>
                <div className="w-24 md:w-32 h-2 md:h-2.5 bg-slate-900/80 rounded-full overflow-hidden border border-slate-700">
                  <div
                    className="h-full bg-red-500 shadow-[0_0_8px_#ef4444]"
                    style={{ width: `${gameState.player.health}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row: Mission Text (Subtle) */}
          <div className="text-center opacity-40 hover:opacity-100 transition-opacity duration-500">
            <p className="text-[10px] text-cyan-200 font-mono tracking-widest uppercase">
              Mission: Preserve the Eternal Flame
            </p>
          </div>
        </div>
      )}

      {(gameState.status === 'game_over' || gameState.status === 'victory') && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-300 p-6">
          <div
            className={`relative w-full max-w-sm p-1 rounded-2xl bg-gradient-to-b ${gameState.status === 'victory' ? 'from-green-500 to-emerald-900' : 'from-red-500 to-red-900'}`}
          >
            <div className="bg-black/90 rounded-xl p-8 flex flex-col items-center text-center border border-white/10">
              <h2
                className={`text-3xl font-black uppercase tracking-widest mb-2 ${gameState.status === 'victory' ? 'text-green-400' : 'text-red-500'}`}
              >
                {gameState.status === 'victory' ? 'Victory' : 'Failure'}
              </h2>

              <div className="w-full h-px bg-white/10 my-4" />

              <div className="flex flex-col gap-2 mb-8">
                <span className="text-slate-400 font-mono text-xs uppercase tracking-wider">
                  Mission Score
                </span>
                <span className="text-4xl font-mono font-bold text-white">
                  {Math.floor(gameState.score)}
                </span>
                {gameState.status === 'victory' && <span className="text-2xl mt-2">👑</span>}
              </div>

              <button
                onClick={startGame}
                className={`w-full py-4 font-bold text-lg uppercase tracking-wider transition-all hover:brightness-110 active:scale-95 ${
                  gameState.status === 'victory'
                    ? 'bg-green-600 text-white hover:bg-green-500'
                    : 'bg-red-600 text-white hover:bg-red-500'
                }`}
                style={{ clipPath: 'polygon(5% 0, 100% 0, 100% 80%, 95% 100%, 0 100%, 0 20%)' }}
              >
                {gameState.status === 'victory' ? 'New Mission' : 'Reboot System'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
