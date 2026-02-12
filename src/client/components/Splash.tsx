interface SplashProps {
  onStart: () => void;
}

export function Splash({ onStart }: SplashProps) {
  return (
    <div className="absolute inset-0 z-50 flex flex-col items-center justify-evenly bg-black text-white px-6">
      {/* Grid Background */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(#334155 1px, transparent 1px), linear-gradient(90deg, #334155 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      {/* Title Section */}
      <div className="flex flex-col items-center gap-2 text-center z-10 transition-opacity duration-300">
        <h1 className="text-4xl md:text-6xl font-black tracking-widest uppercase text-white drop-shadow-lg">
          Line Defence
        </h1>
        <p className="text-lg md:text-xl text-blue-400 font-mono tracking-[0.2em] uppercase text-center">
          Wave 10 is the Final
        </p>
      </div>

      {/* Core Visual (Clickable Trigger) */}
      <div
        className="relative w-40 h-40 md:w-56 md:h-56 cursor-pointer group z-10 transition-transform duration-300 hover:scale-105"
        onClick={onStart}
      >
        {/* Glowing Pulse Rings */}
        <div className="absolute inset-0 rounded-full border-4 border-blue-500/50 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]" />
        <div className="absolute inset-[-15%] rounded-full border border-cyan-400/20 animate-[spin_8s_linear_infinite]" />

        {/* Core Body */}
        <div className="absolute inset-0 bg-blue-600 rounded-full shadow-[0_0_60px_rgba(37,99,235,0.6)] animate-pulse flex items-center justify-center border-4 border-white/90 group-hover:border-white transition-colors">
          <div className="w-3/4 h-3/4 bg-cyan-400 rounded-full opacity-90 blur-md group-hover:opacity-100 transition-opacity" />
        </div>

        {/* Tap Prompt */}
        <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="text-white font-bold tracking-widest text-sm bg-black/50 px-4 py-1 rounded-full border border-white/10 animate-pulse">
            TAP CORE TO START
          </span>
        </div>
      </div>
    </div>
  );
}
