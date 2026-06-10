import React from 'react';

export default function ResultTable({ iterations, category = "root_finding" }: { iterations: any[], category?: string }) {
  if (!iterations || iterations.length === 0) return null;

  const isLinear = category === "linear_systems";
  const numVars = isLinear && iterations.length > 0 && Array.isArray(iterations[iterations.length - 1].value) 
    ? iterations[iterations.length - 1].value.length 
    : 1;
  const detailsKeys = !isLinear && iterations[0].details ? Object.keys(iterations[0].details) : [];

  const exportToCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Headers
    let headers = ["Iteration"];
    if (isLinear) {
      for (let i = 0; i < numVars; i++) headers.push(`x${i+1}`);
    } else {
      headers.push("Approximation");
      detailsKeys.forEach(k => headers.push(k));
    }
    headers.push("Absolute Error");
    headers.push("Relative Error");
    csvContent += headers.join(",") + "\n";

    // Rows
    iterations.forEach(iter => {
      let row = [iter.iteration];
      if (isLinear) {
        if (Array.isArray(iter.value) && typeof iter.value[0] === 'number') {
          iter.value.forEach((v: number) => row.push(v));
        } else {
          row.push(`"${iter.details?.step || "Matrix State"}"`);
          for(let i=0; i<numVars-1; i++) row.push("");
        }
      } else {
        row.push(iter.value);
        detailsKeys.forEach(k => row.push(iter.details[k]));
      }
      row.push(iter.error);
      row.push(iter.rel_error || 0);
      csvContent += row.join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `numerical_results_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="glass-panel p-6 rounded-2xl shadow-xl overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-white flex items-center">
          <svg className="w-5 h-5 mr-2 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
          </svg>
          Iteration Log & Step-by-Step Details
        </h2>
        <button 
          onClick={exportToCSV}
          className="flex items-center space-x-2 bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold uppercase tracking-wider text-gray-300 py-1.5 px-3 rounded-lg transition-colors"
        >
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>Export CSV</span>
        </button>
      </div>

      <div className="overflow-x-auto overflow-y-auto max-h-[220px] -mx-6 px-6 custom-scrollbar">
        <table className="min-w-full text-left border-collapse relative">
          <thead className="sticky top-0 bg-slate-900/95 backdrop-blur-md z-10 shadow-sm">
            <tr className="border-b border-white/10 text-[11px] tracking-wider text-gray-400 uppercase">
              <th className="py-3 px-4 font-semibold whitespace-nowrap">Iter</th>
              {isLinear ? (
                Array.from({length: numVars}).map((_, i) => (
                  <th key={i} className="py-3 px-4 font-semibold whitespace-nowrap text-cyan-400">x{i+1}</th>
                ))
              ) : (
                <>
                  <th className="py-3 px-4 font-semibold whitespace-nowrap text-cyan-400">Approximation</th>
                  {detailsKeys.map(k => (
                    <th key={k} className="py-3 px-4 font-semibold whitespace-nowrap text-purple-400">{k}</th>
                  ))}
                </>
              )}
              <th className="py-3 px-4 font-semibold whitespace-nowrap text-red-400">Abs Error</th>
              <th className="py-3 px-4 font-semibold whitespace-nowrap text-orange-400">Rel Error</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {iterations.map((iter) => (
              <tr key={iter.iteration} className="hover:bg-white/5 transition-colors group">
                <td className="py-3 px-4 text-xs text-gray-300 font-medium">{iter.iteration}</td>
                {isLinear ? (
                  Array.isArray(iter.value) && typeof iter.value[0] === 'number' ? (
                    iter.value.map((v: number, j: number) => (
                      <td key={j} className="py-3 px-4 text-xs text-white font-mono group-hover:text-cyan-400 transition-colors">
                        {v.toFixed(6)}
                      </td>
                    ))
                  ) : (
                    <td colSpan={numVars} className="py-3 px-4 text-xs text-purple-300 font-mono italic">
                      {iter.details?.step || "Matrix Transformation"}
                    </td>
                  )
                ) : (
                  <>
                    <td className="py-3 px-4 text-xs text-white font-mono group-hover:text-cyan-400 transition-colors">
                      {Array.isArray(iter.value) 
                        ? `[${iter.value.map((v: number) => typeof v === 'number' ? v.toFixed(4) : v).join(', ')}]`
                        : typeof iter.value === 'number' ? iter.value.toFixed(8) : iter.value}
                    </td>
                    {detailsKeys.map(k => (
                      <td key={k} className="py-3 px-4 text-xs text-gray-400 font-mono">
                        {typeof iter.details[k] === 'number' 
                          ? (Math.abs(iter.details[k]) < 1e-4 && iter.details[k] !== 0 ? iter.details[k].toExponential(4) : iter.details[k].toFixed(4))
                          : iter.details[k]}
                      </td>
                    ))}
                  </>
                )}
                <td className="py-3 px-4 text-xs text-gray-400 font-mono group-hover:text-red-300 transition-colors">
                  {typeof iter.error === 'number' ? iter.error.toExponential(4) : iter.error || '-'}
                </td>
                <td className="py-3 px-4 text-xs text-gray-500 font-mono group-hover:text-orange-300 transition-colors">
                  {typeof iter.rel_error === 'number' ? iter.rel_error.toExponential(4) : '-'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
