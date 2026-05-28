/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LineChart as ChartIcon, 
  Loader2, 
  ShieldCheck, 
  Sparkles 
} from 'lucide-react';

interface PredictionsViewProps {
  userId: string;
}

export default function PredictionsView({ userId }: PredictionsViewProps) {
  const [forecastPeriod, setForecastPeriod] = useState<'30' | '60' | '90'>('30');
  const [loading, setLoading] = useState(false);
  const [predictionData, setPredictionData] = useState<any | null>(null);

  // Fetch forecast prediction data on mount/change
  const fetchPrediction = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/predict/profit?userId=${userId}&days=${forecastPeriod}`);
      if (response.ok) {
        const data = await response.json();
        setPredictionData(data);
      }
    } catch (e) {
      console.error("Forecaster fetch fail", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrediction();
  }, [forecastPeriod]);

  // Render responsive Custom SVG Line Graph
  const renderSVGChart = (chartData: any[]) => {
    if (!chartData || chartData.length === 0) return null;

    const width = 500;
    const height = 220;
    const padding = 40;

    // Filter values to map coordinates
    const allValues = chartData.flatMap(d => [
      d.actual !== null ? d.actual : null,
      d.predicted !== null ? d.predicted : null
    ]).filter((v): v is number => v !== null);

    const maxVal = Math.max(...allValues, 100);
    const minVal = Math.min(...allValues, -50);
    const range = maxVal - minVal;

    // Helper coordinates converters
    const getX = (index: number) => {
      return padding + (index * (width - 2 * padding) / (chartData.length - 1));
    };

    const getY = (val: number) => {
      const scale = height - 2 * padding;
      return height - padding - ((val - minVal) * scale / (range || 1));
    };

    // Construct SVG Line elements
    const actualPoints: [number, number][] = [];
    const predictedPoints: [number, number][] = [];

    chartData.forEach((d, i) => {
      if (d.actual !== null && d.actual !== undefined) {
        actualPoints.push([getX(i), getY(d.actual)]);
      }
      // If prediction point exists
      if (d.predicted !== null && d.predicted !== undefined) {
        if (predictedPoints.length === 0 && actualPoints.length > 0) {
          // Connect actual line end to predicted line start
          const lastActual = actualPoints[actualPoints.length - 1];
          predictedPoints.push(lastActual);
        }
        predictedPoints.push([getX(i), getY(d.predicted)]);
      }
    });

    const dActualPath = actualPoints.length > 0
      ? `M ${actualPoints.map(p => p.join(',')).join(' L ')}`
      : '';

    const dPredictedPath = predictedPoints.length > 0
      ? `M ${predictedPoints.map(p => p.join(',')).join(' L ')}`
      : '';

    return (
      <div className="bg-zinc-950 rounded-xl p-4 border border-white/5">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
            const gridVal = minVal + ratio * range;
            const gridY = getY(gridVal);
            return (
              <g key={idx}>
                <line
                  x1={padding}
                  y1={gridY}
                  x2={width - padding}
                  y2={gridY}
                  stroke="#27272a"
                  strokeWidth="1"
                  strokeDasharray="4,4"
                />
                <text
                  x={padding - 10}
                  y={gridY + 4}
                  fill="#71717a"
                  fontSize="9"
                  fontFamily="monospace"
                  textAnchor="end"
                >
                  ${Math.round(gridVal)}
                </text>
              </g>
            );
          })}

          {/* Actual line */}
          {dActualPath && (
            <path
              d={dActualPath}
              fill="none"
              stroke="#225588"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Predicted line */}
          {dPredictedPath && (
            <path
              d={dPredictedPath}
              fill="none"
              stroke="#fbbf24"
              strokeWidth="3"
              strokeDasharray="5,4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data Points on actual line */}
          {actualPoints.map((p, idx) => (
            <circle
              key={`act-${idx}`}
              cx={p[0]}
              cy={p[1]}
              r="4"
              fill="#09090b"
              stroke="#225588"
              strokeWidth="2"
            />
          ))}

          {/* Data Points on prediction */}
          {predictedPoints.map((p, idx) => (
            <circle
              key={`pred-${idx}`}
              cx={p[0]}
              cy={p[1]}
              r="4"
              fill="#09090b"
              stroke="#fbbf24"
              strokeWidth="2"
            />
          ))}

          {/* X-Axis Labels */}
          {chartData.map((d, i) => (
            <text
              key={`lbl-${i}`}
              x={getX(i)}
              y={height - padding + 18}
              fill="#8e8e93"
              fontSize="8.5"
              fontFamily="sans-serif"
              textAnchor="middle"
              className="font-medium"
            >
              {d.label}
            </text>
          ))}
        </svg>

        {/* Legend */}
        <div className="flex justify-center items-center space-x-6 mt-4 text-xs font-sans">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 bg-blue-500 inline-block rounded-full"></span>
            <span className="text-zinc-400 font-semibold">Actual Business Profits</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 bg-amber-400 inline-block rounded-full"></span>
            <span className="text-zinc-400 font-semibold">Gemini Projection Range</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 text-white font-sans">
      
      {/* Interval Selector Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-zinc-900/40 text-white p-5 rounded-2xl border border-white/5 space-y-3 sm:space-y-0">
        <div>
          <h4 className="font-bold text-base text-white flex items-center space-x-2">
            <ChartIcon className="w-5 h-5 text-blue-500 animate-pulse" />
            <span>AI-Powered Net Profit Forecaster</span>
          </h4>
          <p className="text-zinc-400 text-xs mt-1">Based on last 6 months of historical aggregated ledger outgoings</p>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs font-bold text-zinc-400 font-mono uppercase tracking-wider">Range:</span>
          <div className="inline-flex rounded-xl border border-white/10 p-0.5 bg-zinc-950">
            {(['30', '60', '90'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setForecastPeriod(p)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  forecastPeriod === p 
                    ? 'bg-blue-600 text-white shadow' 
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                {p} Days
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-zinc-900/40 rounded-2xl border border-dashed border-white/10 space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          <span className="text-xs font-semibold font-mono text-zinc-400">Recalculating forecast vectors with Gemini AI...</span>
        </div>
      ) : predictionData ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Chart Column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-zinc-900/40 rounded-2xl p-5 border border-white/5 space-y-3">
              <span className="text-xs uppercase tracking-wider font-bold text-zinc-400 font-mono block">Projections Trajectory Graph</span>
              {renderSVGChart(predictionData.chartData)}
            </div>

            <div className="bg-amber-950/30 rounded-xl p-4 border border-amber-900/40 text-amber-200 text-xs flex space-x-3 items-start">
              <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5 animate-bounce" />
              <div>
                <strong className="font-bold">Gemini Forecast Summary:</strong>
                <p className="mt-1 leading-relaxed text-zinc-300 font-sans">{predictionData.metrics.insight}</p>
              </div>
            </div>
          </div>

          {/* Forecast Metric Cards */}
          <div className="space-y-4">
            
            {/* Scenarios Overview Card */}
            <div className="rounded-2xl p-5 bg-zinc-900/40 border border-white/5 space-y-4">
              <h5 className="font-bold text-xs uppercase tracking-wider font-mono text-zinc-400">Predicted Net Profit Range</h5>
              
              <div className="space-y-3">
                <div className="bg-zinc-950 border border-white/5 rounded-xl p-3 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-zinc-500 font-bold uppercase font-mono">Low Scenario</span>
                    <span className="text-xs font-bold text-rose-400 block">Risk Bounds</span>
                  </div>
                  <span className="font-mono font-black text-white text-md">${predictionData.metrics.lowScenario}</span>
                </div>

                <div className="bg-zinc-950 border border-blue-500/20 rounded-xl p-3 flex justify-between items-center shadow-lg">
                  <div>
                    <span className="text-[9px] text-blue-400 font-black uppercase font-mono">Medium Baseline</span>
                    <span className="text-xs font-bold text-emerald-400 block">Expected Surplus</span>
                  </div>
                  <span className="font-mono font-black text-blue-400 text-lg">${predictionData.metrics.mediumScenario}</span>
                </div>

                <div className="bg-zinc-950 border border-white/5 rounded-xl p-3 flex justify-between items-center">
                  <div>
                    <span className="text-[9px] text-zinc-500 font-bold uppercase font-mono">High Scenario</span>
                    <span className="text-xs font-bold text-emerald-400 block">Peak Performance Bounds</span>
                  </div>
                  <span className="font-mono font-black text-white text-md">${predictionData.metrics.highScenario}</span>
                </div>
              </div>

              {/* Confidence Index */}
              <div className="pt-3.5 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
                <span className="flex items-center space-x-1.5 font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Forecast Reliability:</span>
                </span>
                <span className="font-mono font-black bg-emerald-950/50 border border-emerald-900 border-dashed text-emerald-400 rounded-lg px-2 py-0.5 text-[10px]">
                  {predictionData.metrics.confidenceScore}%
                </span>
              </div>
            </div>

            {/* Core Drivers checklist */}
            <div className="rounded-2xl p-5 bg-zinc-900/40 border border-white/5 space-y-3">
              <h5 className="font-bold text-xs uppercase tracking-wider font-mono text-zinc-400">Variables Analysed</h5>
              <div className="space-y-2">
                {predictionData.metrics.keyDrivers && predictionData.metrics.keyDrivers.map((dri: string, i: number) => (
                  <div key={i} className="flex space-x-2 text-xs text-zinc-300 font-sans leading-relaxed">
                    <span className="text-blue-500 font-bold">•</span>
                    <span>{dri}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="text-center py-20 text-zinc-500 italic">No forecast data generated. Provide ledger history to initiate predictive analyses.</div>
      )}

    </div>
  );
}
