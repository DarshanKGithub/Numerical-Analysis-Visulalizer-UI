import React from 'react';

const theories: Record<string, any> = {
  bisection: {
    name: "Bisection Method",
    formula: "c = (a + b) / 2",
    advantages: ["Always converges if root is bracketed.", "Simple and robust."],
    disadvantages: ["Very slow convergence.", "Cannot find roots of even multiplicity."],
    convergence: "Linear (Rate = 0.5)"
  },
  newton: {
    name: "Newton-Raphson Method",
    formula: "x_{n+1} = x_n - f(x_n) / f'(x_n)",
    advantages: ["Extremely fast near the root.", "Very accurate."],
    disadvantages: ["Requires analytical derivative.", "Can diverge if initial guess is poor.", "Fails if f'(x) = 0."],
    convergence: "Quadratic (Order = 2)"
  },
  secant: {
    name: "Secant Method",
    formula: "x_{n+1} = x_n - f(x_n) * [(x_n - x_{n-1}) / (f(x_n) - f(x_{n-1}))]",
    advantages: ["Fast convergence.", "Does NOT require analytical derivative."],
    disadvantages: ["Requires two initial guesses.", "Can diverge like Newton's method.", "Slower than Newton-Raphson."],
    convergence: "Super-linear (Order ≈ 1.618)"
  },
  jacobi: {
    name: "Jacobi Method",
    formula: "x_i^{(k+1)} = (1/a_{ii}) [b_i - \\sum_{j \\neq i} a_{ij} x_j^{(k)}]",
    advantages: ["Highly parallelizable.", "Simple to implement for large sparse systems."],
    disadvantages: ["Slow convergence.", "Only guaranteed to converge for strictly diagonally dominant matrices."],
    convergence: "Linear"
  },
  gauss_seidel: {
    name: "Gauss-Seidel Method",
    formula: "x_i^{(k+1)} = (1/a_{ii}) [b_i - \\sum_{j < i} a_{ij} x_j^{(k+1)} - \\sum_{j > i} a_{ij} x_j^{(k)}]",
    advantages: ["Faster convergence than Jacobi.", "Requires less memory (in-place updates)."],
    disadvantages: ["Inherently sequential (hard to parallelize).", "Requires diagonally dominant or positive-definite matrix to guarantee convergence."],
    convergence: "Linear (Faster than Jacobi)"
  }
};

export default function TheoryPanel({ method }: { method: string }) {
  const data = theories[method];
  if (!data) return null;

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-xl border-l-4 border-l-purple-500">
      <h2 className="text-lg font-bold mb-4 text-white flex items-center">
        <svg className="w-5 h-5 mr-2 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
        Theory: {data.name}
      </h2>
      
      <div className="space-y-4">
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Iteration Formula</h3>
          <div className="bg-[#0B0F19]/50 p-3 rounded-lg border border-white/5 font-mono text-sm text-cyan-300 overflow-x-auto text-center">
            {data.formula}
          </div>
        </div>
        
        <div>
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Convergence Type</h3>
          <p className="text-sm text-gray-300 flex items-center">
            <svg className="w-4 h-4 mr-2 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            {data.convergence}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Advantages</h3>
            <ul className="space-y-1">
              {data.advantages.map((adv: string, i: number) => (
                <li key={i} className="text-xs text-gray-400 flex items-start">
                  <svg className="w-3 h-3 mr-1.5 mt-0.5 text-emerald-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  {adv}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Disadvantages</h3>
            <ul className="space-y-1">
              {data.disadvantages.map((dis: string, i: number) => (
                <li key={i} className="text-xs text-gray-400 flex items-start">
                  <svg className="w-3 h-3 mr-1.5 mt-0.5 text-red-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  {dis}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
