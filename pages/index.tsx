import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import axios from 'axios';
import MethodSelector from '../components/MethodSelector';
import ResultTable from '../components/ResultTable';
import Graph from '../components/Graph';
import TheoryPanel from '../components/TheoryPanel';
import ConvergenceRanking from '../components/ConvergenceRanking';

export default function Home() {
  const [globalCategory, setGlobalCategory] = useState('root_finding');
  const [currentMethod, setCurrentMethod] = useState('bisection');
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  // Animation State
  const [currentStep, setCurrentStep] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);

  // Playback Timer
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && result && result.iterations && currentStep < result.iterations.length) {
      timer = setTimeout(() => {
        setCurrentStep(prev => prev + 1);
      }, speed);
    } else if (result && (!result.iterations || currentStep >= result.iterations.length)) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, result, speed]);

  const handleSolve = async (params: any) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setIsPlaying(false);
    setCurrentStep(1);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const response = await axios.post(`${apiUrl}/api/solve`, params);
      setResult(response.data);
      setCurrentStep(1);
      setIsPlaying(true);
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const navItems = [
    { id: 'root_finding', name: 'Root Finding', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6', active: true },
    { id: 'linear_systems', name: 'Linear Systems', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z', active: true },
    { id: 'interpolation', name: 'Interpolation', icon: 'M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z', active: true },
    { id: 'integration', name: 'Integration', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z', active: true },
    { id: 'ode', name: 'ODE Solvers', icon: 'M13 10V3L4 14h7v7l9-11h-7z', active: true }
  ];

  return (
    <div className="min-h-screen bg-[#0B0F19] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0B0F19] to-black text-gray-200 selection:bg-cyan-500/30 font-sans">
      <Head>
        <title>Numerical Analysis Visualizer</title>
        <meta name="description" content="Interactive numerical methods visualizer" />
      </Head>

      <header className="w-full glass-panel border-b border-white/5 px-6 py-4 sticky top-0 z-50">
        <div className="max-w-[1400px] mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-purple-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Numerical <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500">Analysis</span>
            </h1>
          </div>
          <div className="text-sm text-gray-400 hidden sm:block">
            M.Sc. Scientific Computing
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 py-4">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 lg:gap-6">
          
          {/* Global Sidebar Navigation */}
          <div className="xl:col-span-2 flex flex-col space-y-2">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 px-2">Modules</h3>
            {navItems.map(item => (
              <button
                key={item.id}
                disabled={!item.active}
                onClick={() => {
                  setGlobalCategory(item.id);
                  setResult(null);
                  setError(null);
                  setCurrentStep(1);
                }}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all text-left ${!item.active ? 'opacity-40 cursor-not-allowed' : ''} ${globalCategory === item.id ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                </svg>
                <span className="font-medium text-sm">{item.name}</span>
                {!item.active && <span className="ml-auto text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-gray-300">Soon</span>}
              </button>
            ))}
          </div>

          {/* Configuration Column */}
          <div className="xl:col-span-3 space-y-6">
            <MethodSelector 
              category={globalCategory} 
              onSolve={handleSolve} 
              loading={loading} 
              onMethodChange={(m) => setCurrentMethod(m)}
            />
            
            {error && (
              <div className="glass-panel border-red-500/30 text-red-300 p-5 rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
                <h3 className="font-semibold flex items-center mb-1 text-sm">
                  <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Calculation Error
                </h3>
                <p className="text-xs opacity-90">{error}</p>
              </div>
            )}
            
            {!error && <TheoryPanel method={currentMethod} />}
            
          </div>

          {/* Visualization Column */}
          <div className="xl:col-span-7 flex flex-col space-y-4">
            {result ? (
              <>
                {result.category === 'comparison' ? (
                  <ConvergenceRanking results={result.results} />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Current Approximation Stats Widget */}
                    <div className="md:col-span-1 glass-panel border-cyan-500/20 p-5 rounded-2xl text-center relative overflow-hidden shadow-[0_0_30px_rgba(6,182,212,0.1)] transition-all flex flex-col justify-center">
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 to-purple-600"></div>
                      <p className="text-[10px] uppercase tracking-widest font-semibold text-cyan-400 mb-2">
                        {currentStep === result.iterations.length ? "Final Approximation" : "Current Step"}
                      </p>
                      {result.category === 'linear_systems' ? (
                        <div className="text-sm font-mono font-bold text-white tracking-tight flex flex-col space-y-1">
                          {(() => {
                            const val = result.iterations[currentStep - 1].value;
                            if (Array.isArray(val) && val.length > 0 && typeof val[0] === 'number') {
                              return val.map((v: number, i: number) => <span key={i}>x{i+1} = {v.toFixed(4)}</span>);
                            } else if (Array.isArray(val) && val.length > 0 && Array.isArray(val[0])) {
                              return (
                                <div className="grid gap-1 justify-center">
                                  {val.map((row: number[], i: number) => (
                                    <div key={i} className="flex space-x-2">
                                      {row.map((v: number, j: number) => (
                                        <span key={j} className="w-12 text-center bg-white/5 rounded px-1 py-0.5">{Number(v).toPrecision(3)}</span>
                                      ))}
                                    </div>
                                  ))}
                                </div>
                              );
                            } else if (val && val.L && val.U) {
                              return (
                                <div className="flex flex-col space-y-4 items-center scale-90">
                                  <div className="text-xs text-gray-400">L Matrix</div>
                                  <div className="grid gap-1 justify-center">
                                    {val.L.map((row: number[], i: number) => (
                                      <div key={i} className="flex space-x-2">
                                        {row.map((v: number, j: number) => (
                                          <span key={j} className="w-10 text-center bg-white/5 rounded px-1 py-0.5">{Number(v).toPrecision(3)}</span>
                                        ))}
                                      </div>
                                    ))}
                                  </div>
                                  <div className="text-xs text-gray-400 mt-2">U Matrix</div>
                                  <div className="grid gap-1 justify-center">
                                    {val.U.map((row: number[], i: number) => (
                                      <div key={i} className="flex space-x-2">
                                        {row.map((v: number, j: number) => (
                                          <span key={j} className="w-10 text-center bg-white/5 rounded px-1 py-0.5">{Number(v).toPrecision(3)}</span>
                                        ))}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            }
                            return <span>Computing...</span>;
                          })()}
                        </div>
                      ) : result.category === 'interpolation' ? (
                        <p className="text-sm font-mono font-bold text-cyan-300 tracking-tight max-w-[200px] mx-auto overflow-hidden text-ellipsis whitespace-nowrap">
                          {result.iterations[currentStep - 1].value}
                        </p>
                      ) : result.category === 'ode' ? (
                        <p className="text-xl font-mono font-bold text-rose-400 tracking-tight">
                          (x: {result.iterations[currentStep - 1].value[0].toFixed(3)}, y: {result.iterations[currentStep - 1].value[1].toFixed(4)})
                        </p>
                      ) : (
                        <p className="text-3xl font-mono font-bold text-white tracking-tight">
                          {Array.isArray(result.iterations[currentStep - 1].value) 
                            ? `λ=${result.iterations[currentStep - 1].value[0].toFixed(4)}` 
                            : result.iterations[currentStep - 1].value.toFixed(6)}
                        </p>
                      )}
                      <p className="text-xs mt-3 text-gray-400">
                        Step <span className="text-white font-medium">{currentStep}</span> of {result.iterations.length}
                      </p>
                    </div>

                    {/* Playback Controls Component */}
                    <div className="md:col-span-2 glass-panel p-4 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between space-y-4 sm:space-y-0">
                      <div className="flex items-center space-x-2 w-full sm:w-auto justify-center">
                        <button 
                          onClick={() => {
                            if (currentStep === result.iterations.length) {
                              setCurrentStep(1);
                              setIsPlaying(true);
                            } else {
                              setIsPlaying(!isPlaying);
                            }
                          }}
                          className="bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 p-2.5 rounded-full transition-colors focus:outline-none"
                        >
                          {isPlaying ? (
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                          ) : currentStep === result.iterations.length ? (
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" /></svg>
                          ) : (
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                          )}
                        </button>
                        <button onClick={() => { setCurrentStep(prev => Math.max(1, prev - 1)); setIsPlaying(false); }} disabled={currentStep === 1} className="text-gray-400 hover:text-white disabled:opacity-30 p-2"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button>
                        <button onClick={() => { setCurrentStep(prev => Math.min(result.iterations.length, prev + 1)); setIsPlaying(false); }} disabled={currentStep === result.iterations.length} className="text-gray-400 hover:text-white disabled:opacity-30 p-2"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg></button>
                      </div>

                      <div className="flex-grow w-full sm:mx-4 flex items-center">
                        <input type="range" min="1" max={result.iterations.length} value={currentStep} onChange={(e) => { setCurrentStep(parseInt(e.target.value)); setIsPlaying(false); }} className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-400" />
                      </div>

                      <div className="flex items-center">
                        <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="bg-[#0B0F19]/80 border border-white/10 rounded-md px-2 py-1 text-xs text-gray-300 outline-none">
                          <option value={1500}>0.5x</option>
                          <option value={800}>1.0x</option>
                          <option value={300}>2.0x</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                <Graph plotData={result.plot_data} iterations={result.category === 'comparison' ? undefined : result.iterations.slice(0, currentStep)} category={result.category} results={result.results} />
                {result.category !== 'comparison' && <ResultTable iterations={result.iterations.slice(0, currentStep)} category={result.category} />}
              </>
            ) : (
              <div className="glass-panel rounded-2xl h-[600px] flex flex-col items-center justify-center text-gray-500 border-dashed border-2 border-white/5">
                <svg className="w-16 h-16 mb-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <p className="text-lg font-medium text-gray-400">Ready to Compute</p>
                <p className="text-sm mt-2 max-w-sm text-center">Select a numerical module from the sidebar and configure the mathematical parameters to generate visualizations.</p>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}
