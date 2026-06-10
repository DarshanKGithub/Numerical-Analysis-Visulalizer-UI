import React, { useState, useEffect } from 'react';

const PRESETS = [
  { name: "Cubic", func: "x^3 - x - 1", a: '1', b: '2', x0: '1.5', x1: '2' },
  { name: "Cosine", func: "cos(x) - x", a: '0', b: '1', x0: '0.5', x1: '1' },
  { name: "Exponential", func: "e^x - 3*x", a: '0', b: '1', x0: '0.5', x1: '1' }
];

export default function MethodSelector({ 
  category, 
  onSolve, 
  loading, 
  onMethodChange 
}: { 
  category: string, 
  onSolve: any, 
  loading: boolean,
  onMethodChange: (m: string) => void
}) {
  // Root Finding State
  const [method, setMethod] = useState('bisection');
  const [funcStr, setFuncStr] = useState('x^3 - x - 1');
  const [a, setA] = useState('1');
  const [b, setB] = useState('2');
  const [x0, setX0] = useState('1.5');
  const [x1, setX1] = useState('2');

  // Linear Systems State
  const [linearMethod, setLinearMethod] = useState('jacobi');
  const [matrixSize, setMatrixSize] = useState(3);
  const [matrixA, setMatrixA] = useState<string[][]>([
    ['5', '-1', '1'],
    ['1', '6', '-2'],
    ['1', '-1', '8']
  ]);
  const [vectorB, setVectorB] = useState<string[]>(['10', '15', '20']);
  const [initialX, setInitialX] = useState<string[]>(['0', '0', '0']);

  // Interpolation State
  const [interpMethod, setInterpMethod] = useState('lagrange');
  const [points, setPoints] = useState([{x: '1', y: '2'}, {x: '2', y: '3'}, {x: '3', y: '5'}]);

  // Integration State
  const [integMethod, setIntegMethod] = useState('trapezoidal');
  const [integFunc, setIntegFunc] = useState('x^2');
  const [integA, setIntegA] = useState('0');
  const [integB, setIntegB] = useState('2');
  const [integN, setIntegN] = useState('10');

  // ODE State
  const [odeMethod, setOdeMethod] = useState('euler');
  const [odeFunc, setOdeFunc] = useState('x + y');
  const [odeX0, setOdeX0] = useState('0');
  const [odeY0, setOdeY0] = useState('1');
  const [odeH, setOdeH] = useState('0.1');
  const [odeXEnd, setOdeXEnd] = useState('1');

  // Report method change to parent for Theory Panel
  useEffect(() => {
    if (category === 'root_finding') onMethodChange(method);
    else if (category === 'linear_systems') onMethodChange(linearMethod);
    else if (category === 'interpolation') onMethodChange(interpMethod);
    else if (category === 'integration') onMethodChange(integMethod);
    else if (category === 'ode') onMethodChange(odeMethod);
  }, [category, method, linearMethod, interpMethod, integMethod, odeMethod, onMethodChange]);

  const loadPreset = (preset: typeof PRESETS[0]) => {
    setFuncStr(preset.func);
    setA(preset.a);
    setB(preset.b);
    setX0(preset.x0);
    setX1(preset.x1);
  };

  const handleMatrixSizeChange = (newSize: number) => {
    setMatrixSize(newSize);
    
    const newA = Array(newSize).fill(0).map((_, i) => 
      Array(newSize).fill(0).map((_, j) => (i < matrixA.length && j < matrixA[i].length) ? matrixA[i][j] : '0')
    );
    for(let i=0; i<newSize; i++) if (i >= matrixA.length) newA[i][i] = '5';
    setMatrixA(newA);

    const newB = Array(newSize).fill(0).map((_, i) => i < vectorB.length ? vectorB[i] : '0');
    setVectorB(newB);

    const newX = Array(newSize).fill(0).map((_, i) => i < initialX.length ? initialX[i] : '0');
    setInitialX(newX);
  };

  const handleMatrixAChange = (i: number, j: number, val: string) => {
    const newA = [...matrixA];
    newA[i] = [...newA[i]];
    newA[i][j] = val;
    setMatrixA(newA);
  };

  const handleVectorBChange = (i: number, val: string) => {
    const newB = [...vectorB];
    newB[i] = val;
    setVectorB(newB);
  };

  const handlePointChange = (index: number, field: 'x' | 'y', val: string) => {
    const newPoints = [...points];
    newPoints[index] = { ...newPoints[index], [field]: val };
    setPoints(newPoints);
  };

  const addPoint = () => setPoints([...points, { x: '', y: '' }]);
  const removePoint = (index: number) => setPoints(points.filter((_, i) => i !== index));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (category === 'root_finding') {
      onSolve({
        method,
        func_str: funcStr,
        a: a ? parseFloat(a) : null,
        b: b ? parseFloat(b) : null,
        x0: x0 ? parseFloat(x0) : null,
        x1: x1 ? parseFloat(x1) : null,
      });
    } else if (category === 'linear_systems') {
      const A = matrixA.map(row => row.map(val => parseFloat(val) || 0));
      const b_vector = vectorB.map(val => parseFloat(val) || 0);
      const x0_vector = initialX.map(val => parseFloat(val) || 0);
      
      onSolve({
        method: linearMethod,
        A,
        b_vector,
        x0_vector
      });
    } else if (category === 'interpolation') {
      onSolve({
        method: interpMethod,
        points: points.map(p => ({ x: parseFloat(p.x)||0, y: parseFloat(p.y)||0 }))
      });
    } else if (category === 'integration') {
      onSolve({
        method: integMethod,
        func_str: integFunc,
        a: parseFloat(integA),
        b: parseFloat(integB),
        n: parseInt(integN)
      });
    } else if (category === 'ode') {
      onSolve({
        method: odeMethod,
        func_str: odeFunc,
        x0: parseFloat(odeX0),
        y0: parseFloat(odeY0),
        h: parseFloat(odeH),
        x_end: parseFloat(odeXEnd)
      });
    }
  };

  const inputClasses = "w-full bg-[#0B0F19]/50 border border-white/10 rounded-xl px-4 py-2.5 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all";
  const labelClasses = "block text-xs font-semibold tracking-wide text-gray-400 mb-1.5 uppercase";

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-xl">
      <h2 className="text-lg font-bold mb-6 text-white flex items-center justify-between">
        <span className="flex items-center">
          <svg className="w-5 h-5 mr-2 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          Solver Configuration
        </span>
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        
        {category === 'root_finding' && (
          <>
            <div>
              <label className={labelClasses}>Method</label>
              <div className="relative">
                <select value={method} onChange={(e) => setMethod(e.target.value)} className={`${inputClasses} appearance-none cursor-pointer [&>option]:bg-slate-900`}>
                  <option value="bisection">Bisection Method</option>
                  <option value="newton">Newton-Raphson Method</option>
                  <option value="secant">Secant Method</option>
                  <option value="compare" className="text-purple-400 font-bold">Compare All Methods 🏆</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-end mb-1.5">
                <label className="block text-xs font-semibold tracking-wide text-gray-400 uppercase">Function f(x)</label>
                <div className="flex space-x-2">
                  {PRESETS.map(preset => (
                    <button 
                      key={preset.name} type="button" onClick={() => loadPreset(preset)}
                      className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 transition-colors"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>
              <input type="text" value={funcStr} onChange={(e) => setFuncStr(e.target.value)} className={`${inputClasses} font-mono`} placeholder="e.g., x^3 - x - 1" required />
            </div>

            {(method === 'bisection' || method === 'compare') && (
              <div className="grid grid-cols-2 gap-4">
                <div><label className={labelClasses}>Lower Bound (a)</label><input type="number" step="any" value={a} onChange={(e) => setA(e.target.value)} className={inputClasses} required /></div>
                <div><label className={labelClasses}>Upper Bound (b)</label><input type="number" step="any" value={b} onChange={(e) => setB(e.target.value)} className={inputClasses} required /></div>
              </div>
            )}

            {(method === 'newton' || method === 'compare') && (
              <div><label className={labelClasses}>Initial Guess (x0)</label><input type="number" step="any" value={x0} onChange={(e) => setX0(e.target.value)} className={inputClasses} required /></div>
            )}

            {(method === 'secant' || method === 'compare') && (
              <div className="grid grid-cols-2 gap-4">
                {method !== 'compare' && <div><label className={labelClasses}>Guess 1 (x0)</label><input type="number" step="any" value={x0} onChange={(e) => setX0(e.target.value)} className={inputClasses} required /></div>}
                <div><label className={labelClasses}>Guess 2 (x1)</label><input type="number" step="any" value={x1} onChange={(e) => setX1(e.target.value)} className={inputClasses} required /></div>
              </div>
            )}
          </>
        )}
        
        {category === 'linear_systems' && (
          <>
            <div>
              <label className={labelClasses}>Iterative Method</label>
              <div className="relative">
                <select value={linearMethod} onChange={(e) => setLinearMethod(e.target.value)} className={`${inputClasses} appearance-none cursor-pointer [&>option]:bg-slate-900`}>
                  <option value="jacobi">Jacobi Method</option>
                  <option value="gauss_seidel">Gauss-Seidel Method</option>
                  <option value="gauss_elimination">Gauss Elimination</option>
                  <option value="lu_decomposition">LU Decomposition</option>
                  <option value="power_method">Power Method (Eigenvalues)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            <div>
              <label className={labelClasses}>Matrix Size (N x N)</label>
              <div className="relative">
                <select value={matrixSize} onChange={(e) => handleMatrixSizeChange(Number(e.target.value))} className={`${inputClasses} appearance-none cursor-pointer [&>option]:bg-slate-900`}>
                  <option value={2}>2 x 2</option>
                  <option value={3}>3 x 3</option>
                  <option value={4}>4 x 4</option>
                  <option value={5}>5 x 5</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className={labelClasses}>Coefficient Matrix (A) & Vector (b)</label>
              <div className="flex space-x-2 sm:space-x-4">
                <div className="flex-1 bg-[#0B0F19]/30 p-2 sm:p-3 rounded-xl border border-white/5" style={{ display: 'grid', gridTemplateColumns: `repeat(${matrixSize}, minmax(0, 1fr))`, gap: '4px' }}>
                  {matrixA.map((row, i) => 
                    row.map((val, j) => (
                      <input key={`A-${i}-${j}`} type="number" step="any" value={val} onChange={(e) => handleMatrixAChange(i, j, e.target.value)} className="w-full bg-[#0B0F19]/50 border border-white/10 rounded-md px-1 sm:px-2 py-1 text-center text-xs sm:text-sm text-gray-200 focus:outline-none focus:border-cyan-500 font-mono" required />
                    ))
                  )}
                </div>
                <div className="w-12 sm:w-16 bg-[#0B0F19]/30 p-2 sm:p-3 rounded-xl border border-white/5 flex flex-col space-y-1 sm:space-y-[4px]">
                  {vectorB.map((val, i) => (
                    <input key={`b-${i}`} type="number" step="any" value={val} onChange={(e) => handleVectorBChange(i, e.target.value)} className="w-full bg-[#0B0F19]/50 border border-white/10 rounded-md px-1 sm:px-2 py-1 text-center text-xs sm:text-sm text-gray-200 focus:outline-none focus:border-purple-500 font-mono" required />
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
        
        {category === 'interpolation' && (
          <>
            <div>
              <label className={labelClasses}>Interpolation Method</label>
              <div className="relative">
                <select value={interpMethod} onChange={(e) => setInterpMethod(e.target.value)} className={`${inputClasses} appearance-none cursor-pointer [&>option]:bg-slate-900`}>
                  <option value="lagrange">Lagrange Interpolation</option>
                  <option value="newton_forward">Newton Forward Interpolation</option>
                  <option value="least_squares">Least Squares Fit</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={labelClasses}>Data Points (x, y)</label>
                <button type="button" onClick={addPoint} className="text-xs text-cyan-400 hover:text-cyan-300 font-bold">+ Add Point</button>
              </div>
              <div className="space-y-2 max-h-[150px] overflow-y-auto custom-scrollbar pr-2">
                {points.map((p, i) => (
                  <div key={i} className="flex space-x-2 items-center">
                    <input type="number" step="any" value={p.x} onChange={(e) => handlePointChange(i, 'x', e.target.value)} className={`${inputClasses} py-1.5`} placeholder="x" required />
                    <input type="number" step="any" value={p.y} onChange={(e) => handlePointChange(i, 'y', e.target.value)} className={`${inputClasses} py-1.5`} placeholder="y" required />
                    {points.length > 2 && (
                      <button type="button" onClick={() => removePoint(i)} className="text-red-400 hover:text-red-300 p-1">✕</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {category === 'integration' && (
          <>
            <div>
              <label className={labelClasses}>Integration Method</label>
              <div className="relative">
                <select value={integMethod} onChange={(e) => setIntegMethod(e.target.value)} className={`${inputClasses} appearance-none cursor-pointer [&>option]:bg-slate-900`}>
                  <option value="trapezoidal">Trapezoidal Rule</option>
                  <option value="simpson">Simpson's 1/3 Rule</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>
            <div>
              <label className={labelClasses}>Function f(x)</label>
              <input type="text" value={integFunc} onChange={(e) => setIntegFunc(e.target.value)} className={`${inputClasses} font-mono`} placeholder="e.g., x^2" required />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><label className={labelClasses}>Lower Bound (a)</label><input type="number" step="any" value={integA} onChange={(e) => setIntegA(e.target.value)} className={inputClasses} required /></div>
              <div><label className={labelClasses}>Upper Bound (b)</label><input type="number" step="any" value={integB} onChange={(e) => setIntegB(e.target.value)} className={inputClasses} required /></div>
              <div><label className={labelClasses}>Intervals (n)</label><input type="number" step="1" value={integN} onChange={(e) => setIntegN(e.target.value)} className={inputClasses} required /></div>
            </div>
          </>
        )}

        {category === 'ode' && (
          <>
            <div>
              <label className={labelClasses}>ODE Solver</label>
              <div className="relative">
                <select value={odeMethod} onChange={(e) => setOdeMethod(e.target.value)} className={`${inputClasses} appearance-none cursor-pointer [&>option]:bg-slate-900`}>
                  <option value="euler">Euler Method</option>
                  <option value="rk4">Runge-Kutta 4 (RK4)</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-400">
                  <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                </div>
              </div>
            </div>
            <div>
              <label className={labelClasses}>Function f(x, y) = dy/dx</label>
              <input type="text" value={odeFunc} onChange={(e) => setOdeFunc(e.target.value)} className={`${inputClasses} font-mono`} placeholder="e.g., x + y" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClasses}>Initial x (x0)</label><input type="number" step="any" value={odeX0} onChange={(e) => setOdeX0(e.target.value)} className={inputClasses} required /></div>
              <div><label className={labelClasses}>Initial y (y0)</label><input type="number" step="any" value={odeY0} onChange={(e) => setOdeY0(e.target.value)} className={inputClasses} required /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClasses}>Step Size (h)</label><input type="number" step="any" value={odeH} onChange={(e) => setOdeH(e.target.value)} className={inputClasses} required /></div>
              <div><label className={labelClasses}>Target x</label><input type="number" step="any" value={odeXEnd} onChange={(e) => setOdeXEnd(e.target.value)} className={inputClasses} required /></div>
            </div>
          </>
        )}

        <button 
          type="submit" 
          disabled={loading}
          className="w-full mt-4 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)] disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Computing...
            </span>
          ) : 'Compute Results'}
        </button>
      </form>
    </div>
  );
}
