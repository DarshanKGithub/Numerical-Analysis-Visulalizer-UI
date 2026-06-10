import React from 'react';

export default function ConvergenceRanking({ results }: { results: any }) {
  if (!results) return null;

  const validResults = Object.keys(results)
    .filter(k => results[k].root !== undefined && !results[k].error)
    .map(k => ({
      method: k,
      iterations: results[k].iterations.length,
      time: results[k].time,
      root: results[k].root
    }))
    .sort((a, b) => a.iterations - b.iterations || a.time - b.time);

  if (validResults.length === 0) return null;

  const getMedal = (index: number) => {
    if (index === 0) return { icon: "🏆", color: "from-yellow-400 to-yellow-600", text: "text-yellow-400", shadow: "shadow-[0_0_20px_rgba(250,204,21,0.2)]" };
    if (index === 1) return { icon: "🥈", color: "from-gray-300 to-gray-500", text: "text-gray-300", shadow: "" };
    if (index === 2) return { icon: "🥉", color: "from-amber-600 to-amber-800", text: "text-amber-600", shadow: "" };
    return { icon: "", color: "from-gray-700 to-gray-900", text: "text-gray-500", shadow: "" };
  };

  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-xl w-full">
      <h2 className="text-lg font-bold mb-6 text-white flex items-center justify-center">
        <svg className="w-5 h-5 mr-2 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
        Convergence Speed Ranking
      </h2>

      <div className="flex flex-col md:flex-row items-end justify-center gap-4 mt-8 pb-4">
        {validResults.map((res, i) => {
          const medal = getMedal(i);
          // Calculate relative height for podium effect (1st is tallest, 2nd is medium, 3rd is shortest)
          let heightClass = "h-24";
          if (i === 0) heightClass = "h-40 md:-mt-8 z-10";
          if (i === 1) heightClass = "h-32";
          
          // Reorder for visual podium (2nd, 1st, 3rd) on desktop
          let orderClass = "order-last md:order-none";
          if (i === 0) orderClass = "order-first md:order-2";
          if (i === 1) orderClass = "order-2 md:order-1";
          if (i === 2) orderClass = "order-3 md:order-3";

          return (
            <div key={res.method} className={`flex flex-col items-center ${orderClass} w-full md:w-32`}>
              <div className="text-4xl mb-2 animate-bounce" style={{ animationDelay: `${i * 0.2}s` }}>
                {medal.icon}
              </div>
              <div className={`w-full bg-gradient-to-t ${medal.color} rounded-t-xl ${heightClass} flex flex-col items-center justify-end pb-4 ${medal.shadow} relative overflow-hidden transition-all hover:-translate-y-1`}>
                <div className="absolute top-0 left-0 w-full h-full bg-white/10" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 30%, 0 100%)' }}></div>
                <div className="z-10 text-center px-2">
                  <p className="font-bold text-white text-sm whitespace-nowrap overflow-hidden text-ellipsis max-w-[100px]">{capitalize(res.method)}</p>
                  <p className="text-[10px] font-mono text-white/80">{res.iterations} Iterations</p>
                  <p className="text-[10px] font-mono text-white/60">{res.time.toFixed(2)} ms</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 border-t border-white/10 pt-4">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Comparison Metrics</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {validResults.map(res => (
            <div key={`metric-${res.method}`} className="bg-[#0B0F19]/50 rounded-lg p-3 border border-white/5">
              <p className={`text-sm font-bold ${getMedal(validResults.findIndex(r => r.method === res.method)).text}`}>
                {capitalize(res.method)}
              </p>
              <div className="mt-2 space-y-1">
                <p className="text-xs text-gray-400 flex justify-between"><span>Root:</span> <span className="font-mono text-white">{res.root.toFixed(6)}</span></p>
                <p className="text-xs text-gray-400 flex justify-between"><span>Steps:</span> <span className="font-mono text-white">{res.iterations}</span></p>
                <p className="text-xs text-gray-400 flex justify-between"><span>Time:</span> <span className="font-mono text-white">{res.time.toFixed(2)}ms</span></p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
