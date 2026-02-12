import '../index.css';

import { requestExpandedMode } from '@devvit/web/client';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

export const Splash = () => {
  const handleStart = (e: React.MouseEvent) => {
    requestExpandedMode(e.nativeEvent, 'game');
  };

  return (
    <div className="flex relative flex-col justify-center items-center min-h-screen bg-black text-white overflow-hidden px-6">
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative mb-12">
        <div className="w-24 h-24 bg-blue-500 rounded-xl rotate-45 animate-pulse shadow-[0_0_50px_#3b82f6] border-4 border-white flex items-center justify-center">
          <div className="w-16 h-16 bg-blue-400 rounded-lg animate-bounce" />
        </div>
      </div>

      <div className="flex flex-col items-center gap-6 z-10 mb-16">
        <h1 className="text-5xl md:text-6xl font-black text-center tracking-tighter bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent drop-shadow-lg leading-tight">
          <span className="text-blue-400">LINE</span>
          <span className="text-cyan-300">DEFENSE</span>
        </h1>
        <p className="text-lg md:text-xl text-center text-slate-400 font-mono tracking-[0.3em] md:tracking-[0.5em] uppercase">
          Defend The Core
        </p>
      </div>

      <div className="text-slate-500 text-sm md:text-base text-center mb-8">Until Wave 10</div>

      <div
        className="relative w-24 h-24 cursor-pointer group z-10 transition-transform duration-300 hover:scale-105"
        onClick={handleStart}
      >
        <div className="absolute inset-0 rounded-full border-4 border-blue-500/50 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]" />
        <div className="absolute inset-[-15%] rounded-full border border-cyan-400/20 animate-[spin_8s_linear_infinite]" />
        <div className="absolute inset-0 bg-blue-600 rounded-full shadow-[0_0_60px_rgba(37,99,235,0.6)] animate-pulse flex items-center justify-center border-4 border-white/90 group-hover:border-white transition-colors">
          <div className="w-3/4 h-3/4 bg-cyan-400 rounded-full opacity-90 blur-md group-hover:opacity-100 transition-opacity" />
        </div>
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
