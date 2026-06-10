import React, { useState } from 'react';
import dynamic from 'next/dynamic';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

export default function Graph({ plotData, iterations, category = "root_finding", results }: { plotData: any, iterations?: any[], category?: string, results?: any }) {
  const [activeTab, setActiveTab] = useState<'function' | 'convergence' | 'error'>('convergence');

  if (category !== 'comparison' && (!iterations || iterations.length === 0)) return null;
  if (category === 'comparison' && !results) return null;

  const layoutBase = {
    autosize: true,
    margin: { l: 50, r: 20, t: 30, b: 50 },
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    font: { color: '#94a3b8', family: 'Inter, sans-serif' },
    xaxis: { 
      gridcolor: 'rgba(255,255,255,0.05)', 
      zerolinecolor: 'rgba(255,255,255,0.2)',
      tickfont: { color: '#64748b' }
    },
    yaxis: { 
      gridcolor: 'rgba(255,255,255,0.05)', 
      zerolinecolor: 'rgba(255,255,255,0.2)',
      tickfont: { color: '#64748b' }
    }
  };

  let convergenceData: any[] = [];
  if (category === "root_finding" && iterations) {
    convergenceData = [
      {
        x: iterations.map(i => i.iteration),
        y: iterations.map(i => i.value),
        type: 'scatter',
        mode: 'lines+markers',
        name: 'Approximation',
        line: { color: '#10b981', width: 2 },
        marker: { size: 6, color: '#10b981' }
      }
    ];
  } else if (category === "linear_systems" && iterations) {
    const numVariables = iterations[0].value.length;
    const colors = ['#10b981', '#06b6d4', '#a855f7', '#f59e0b', '#ef4444'];
    for (let j = 0; j < numVariables; j++) {
      convergenceData.push({
        x: iterations.map(i => i.iteration),
        y: iterations.map(i => i.value[j]),
        type: 'scatter',
        mode: 'lines+markers',
        name: `x${j + 1}`,
        line: { color: colors[j % colors.length], width: 2 },
        marker: { size: 6, color: colors[j % colors.length] }
      });
    }
  } else if (category === "comparison" && results) {
    const colors = { bisection: '#10b981', newton: '#06b6d4', secant: '#a855f7' };
    Object.keys(results).forEach(method => {
      const res = results[method];
      if (!res.error && res.iterations) {
        convergenceData.push({
          x: res.iterations.map((i: any) => i.iteration),
          y: res.iterations.map((i: any) => i.error === 0 ? 1e-15 : i.error),
          type: 'scatter',
          mode: 'lines+markers',
          name: method.charAt(0).toUpperCase() + method.slice(1),
          line: { color: colors[method as keyof typeof colors], width: 2 },
          marker: { size: 6, color: colors[method as keyof typeof colors] }
        });
      }
    });
  }

  const root = category === "root_finding" && iterations ? iterations[iterations.length - 1].value : 
               category === "comparison" && results ? (results.bisection?.root || results.newton?.root || results.secant?.root) : null;

  return (
    <div className="glass-panel p-4 rounded-2xl shadow-xl flex flex-col h-[320px]">
      <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-3">
        <div className="flex space-x-2">
          {(category === "root_finding" || category === "interpolation") && (
            <button 
              onClick={() => setActiveTab('function')} 
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'function' ? 'bg-cyan-500/20 text-cyan-400' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
            >
              Function Curve
            </button>
          )}
          {category !== 'comparison' && category !== 'integration' && category !== 'ode' && (
            <button 
              onClick={() => setActiveTab('convergence')} 
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'convergence' ? 'bg-emerald-500/20 text-emerald-400' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
            >
              Convergence Path
            </button>
          )}
          <button 
            onClick={() => setActiveTab('error')} 
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${activeTab === 'error' || category === 'comparison' ? 'bg-orange-500/20 text-orange-400' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
          >
            {category === 'comparison' ? 'Comparison (Log Scale)' : 'Error Analysis'}
          </button>
        </div>
      </div>

      <div className="flex-1 w-full relative">
        {/* Function Tab */}
        {activeTab === 'function' && category === "root_finding" && plotData && plotData.x && (
          <div className="absolute inset-0">
            <Plot
              data={[
                { x: plotData.x, y: plotData.y, type: 'scatter', mode: 'lines', name: 'f(x)', line: { color: '#06b6d4', width: 2.5 } },
                ...(root !== null ? [{ x: [root], y: [0], type: 'scatter', mode: 'markers', name: 'Root', marker: { color: '#a855f7', size: 12, line: { color: '#fff', width: 2 } } }] : [])
              ] as any[]}
              layout={{ ...layoutBase, showlegend: true, legend: { orientation: 'h', y: -0.2, font: { color: '#e2e8f0' } } }}
              useResizeHandler={true} style={{ width: '100%', height: '100%' }} config={{ responsive: true, displayModeBar: false }}
            />
          </div>
        )}

        {activeTab === 'function' && category === "interpolation" && plotData && plotData.curve && (
          <div className="absolute inset-0">
            <Plot
              data={[
                { x: plotData.curve.x, y: plotData.curve.y, type: 'scatter', mode: 'lines', name: 'Fitted Curve', line: { color: '#06b6d4', width: 2.5 } },
                { x: plotData.points.x, y: plotData.points.y, type: 'scatter', mode: 'markers', name: 'Data Points', marker: { color: '#a855f7', size: 10, line: { color: '#fff', width: 2 } } }
              ] as any[]}
              layout={{ ...layoutBase, showlegend: true, legend: { orientation: 'h', y: -0.2, font: { color: '#e2e8f0' } } }}
              useResizeHandler={true} style={{ width: '100%', height: '100%' }} config={{ responsive: true, displayModeBar: false }}
            />
          </div>
        )}

        {activeTab === 'function' && category === "integration" && plotData && plotData.curve && (
          <div className="absolute inset-0">
            <Plot
              data={[
                { x: plotData.curve.x, y: plotData.curve.y, type: 'scatter', mode: 'lines', name: 'f(x)', line: { color: '#06b6d4', width: 2.5 } },
                { 
                  x: plotData.curve.x.filter((x: number) => x >= plotData.fillRange[0] && x <= plotData.fillRange[1]), 
                  y: plotData.curve.y.filter((_: any, i: number) => plotData.curve.x[i] >= plotData.fillRange[0] && plotData.curve.x[i] <= plotData.fillRange[1]), 
                  type: 'scatter', mode: 'lines', fill: 'tozeroy', fillcolor: 'rgba(6, 182, 212, 0.2)', name: 'Integral Area', line: { color: 'transparent' }
                }
              ] as any[]}
              layout={{ ...layoutBase, showlegend: true, legend: { orientation: 'h', y: -0.2, font: { color: '#e2e8f0' } } }}
              useResizeHandler={true} style={{ width: '100%', height: '100%' }} config={{ responsive: true, displayModeBar: false }}
            />
          </div>
        )}

        {activeTab === 'function' && category === "ode" && plotData && plotData.curve && (
          <div className="absolute inset-0">
            <Plot
              data={[
                { x: plotData.curve.x, y: plotData.curve.y, type: 'scatter', mode: 'lines+markers', name: 'Trajectory', line: { color: '#f43f5e', width: 2.5 }, marker: { size: 6, color: '#f43f5e' } }
              ] as any[]}
              layout={{ ...layoutBase, showlegend: true, legend: { orientation: 'h', y: -0.2, font: { color: '#e2e8f0' } } }}
              useResizeHandler={true} style={{ width: '100%', height: '100%' }} config={{ responsive: true, displayModeBar: false }}
            />
          </div>
        )}

        {/* Convergence Tab */}
        {activeTab === 'convergence' && category !== "comparison" && iterations && (
          <div className="absolute inset-0">
            <Plot
              data={convergenceData as any[]}
              layout={{
                ...layoutBase,
                xaxis: { ...layoutBase.xaxis, title: { text: 'Iteration', font: { color: '#94a3b8' } }, dtick: 1 },
                yaxis: { ...layoutBase.yaxis, title: { text: 'Value', font: { color: '#94a3b8' } } },
                showlegend: category === "linear_systems",
                legend: { orientation: 'h', y: -0.2, font: { color: '#e2e8f0' } }
              }}
              useResizeHandler={true} style={{ width: '100%', height: '100%' }} config={{ responsive: true, displayModeBar: false }}
            />
          </div>
        )}

        {/* Error Tab */}
        {(activeTab === 'error' || category === "comparison") && (
          <div className="absolute inset-0">
            <Plot
              data={category === "comparison" ? convergenceData : [
                {
                  x: iterations!.map(i => i.iteration),
                  y: iterations!.map(i => i.error === 0 ? 1e-15 : i.error),
                  type: 'scatter', mode: 'lines+markers', name: 'Absolute Error',
                  line: { color: '#f87171', width: 2 }, marker: { size: 6, color: '#f87171' }
                },
                {
                  x: iterations!.map(i => i.iteration),
                  y: iterations!.map(i => (i.rel_error || 0) === 0 ? 1e-15 : i.rel_error),
                  type: 'scatter', mode: 'lines+markers', name: 'Relative Error',
                  line: { color: '#fb923c', width: 2, dash: 'dot' }, marker: { size: 5, color: '#fb923c' }
                }
              ]}
              layout={{
                ...layoutBase,
                xaxis: { ...layoutBase.xaxis, title: { text: 'Iteration', font: { color: '#94a3b8' } }, dtick: 1 },
                yaxis: { ...layoutBase.yaxis, type: 'log', title: { text: 'Error', font: { color: '#94a3b8' } } },
                showlegend: true, legend: { orientation: 'h', y: -0.2, font: { color: '#e2e8f0' } }
              }}
              useResizeHandler={true} style={{ width: '100%', height: '100%' }} config={{ responsive: true, displayModeBar: false }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
