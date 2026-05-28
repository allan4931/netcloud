/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Lightbulb, 
  CheckCircle, 
  HelpCircle, 
  AlertTriangle, 
  Loader2, 
  ShieldAlert, 
  GitCompare, 
  PiggyBank, 
  Navigation,
  Sparkles,
  RefreshCw
} from 'lucide-react';

interface StartupValidatorProps {
  userId: string;
}

export default function StartupValidator({ userId }: StartupValidatorProps) {
  // Input states
  const [ideaText, setIdeaText] = useState('');
  const [targetCustomer, setTargetCustomer] = useState('');
  const [pricePoint, setPricePoint] = useState('');
  const [startingCapital, setStartingCapital] = useState('');

  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<any | null>(null);
  const [historyReports, setHistoryReports] = useState<any[]>([]);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`/api/validate-idea?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setHistoryReports(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [userId]);

  const handleSubmitValidation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaText || !targetCustomer || !pricePoint || !startingCapital) return;

    setLoading(true);
    setReportResult(null);
    try {
      const res = await fetch('/api/validate-idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          ideaText,
          targetCustomer,
          pricePoint,
          startingCapital
        })
      });

      if (res.ok) {
        const data = await res.json();
        setReportResult(data.validationReport);
        fetchHistory(); // refresh history list
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setIdeaText('');
    setTargetCustomer('');
    setPricePoint('');
    setStartingCapital('');
    setReportResult(null);
  };

  // Quick pre-filled local ideas for regional small business markets
  const demoSeedIdeas = () => {
    setIdeaText("I want to establish solar battery swap kiosks for street vendors so they keep lighting active in evenings.");
    setTargetCustomer("Fruit sellers, repair guys, combi ranking coordinators working from 5pm to 11pm.");
    setPricePoint("$0.50 cash per swapped battery cell charge");
    setStartingCapital("350");
  };

  return (
    <div className="space-y-6">
      
      {/* Upper informational Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-white text-[#1E354A] p-5 rounded-2xl shadow-sm border border-[#2B5B84]/15 space-y-3 sm:space-y-0">
        <div>
          <h4 className="font-bold text-base text-[#1E354A] flex items-center space-x-2">
            <Lightbulb className="w-5 h-5 text-amber-500 animate-bounce" />
            <span>Startup Incubator & Idea Validator</span>
          </h4>
          <p className="text-stone-500 text-xs">A comprehensive viability grader and hazard scanning oracle powered by Gemini AI</p>
        </div>
        <button
          type="button"
          onClick={demoSeedIdeas}
          className="text-xs px-3 py-1.5 border border-[#225588]/40 hover:bg-[#E6ECF2] text-[#225588] font-bold rounded"
        >
          Seed Sample Idea
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left column: input details form */}
        <div className="bg-[#E6ECF2] rounded-2xl p-6 border border-[#2B5B84]/10 space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1E354A]/80 block">Draft the Venture Blueprint</span>
          
          <form onSubmit={handleSubmitValidation} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#1E354A]/80 mb-1">What is your startup business idea?</label>
              <textarea
                required
                rows={3}
                value={ideaText}
                onChange={(e) => setIdeaText(e.target.value)}
                placeholder='e.g., "Exporting dried premium nuts and mango chips directly to regional wholesale clients..."'
                className="w-full px-3 py-2 bg-white rounded-xl text-sm border outline-none border-stone-300 focus:border-[#225588] text-[#1E354A] resize-none"
              />
            </div>

            <div className="space-y-3 bg-white/40 p-3.5 rounded-xl border border-stone-200">
              <span className="block text-[10px] uppercase font-black tracking-wider text-[#1E354A]/60">Incubator clarifications</span>

              <div>
                <label className="block text-[11px] font-semibold text-[#1E354A] mb-0.5">1. Target Customer segment profile?</label>
                <input
                  type="text"
                  required
                  value={targetCustomer}
                  onChange={(e) => setTargetCustomer(e.target.value)}
                  placeholder="e.g., Rural farming merchants / local suburbs homeowners"
                  className="w-full px-3 py-1.5 bg-white rounded-lg text-xs border outline-none border-stone-300 focus:border-[#225588] text-[#1E354A]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-[#1E354A] mb-0.5">2. Planned retail price?</label>
                  <input
                    type="text"
                    required
                    value={pricePoint}
                    onChange={(e) => setPricePoint(e.target.value)}
                    placeholder="e.g., $5.00 cash units / swap fees"
                    className="w-full px-3 py-1.5 bg-white rounded-lg text-xs border outline-none border-stone-300 focus:border-[#225588] text-[#1E354A]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#1E354A] mb-0.5">3. Available Capital (USD)?</label>
                  <input
                    type="number"
                    required
                    value={startingCapital}
                    onChange={(e) => setStartingCapital(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full px-3 py-1.5 bg-white rounded-lg text-xs border outline-none border-stone-300 focus:border-[#225588] text-[#1E354A] font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                id="startup-validate-btn"
                type="submit"
                disabled={loading || !ideaText}
                className="flex-1 py-3 bg-gradient-to-r from-[#225588] to-[#2B5B84] text-white font-bold text-sm rounded-xl shadow-md cursor-pointer hover:brightness-110 flex items-center justify-center space-x-2 active:scale-95 transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Grading with Gemini Incubator...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-white" />
                    <span>Validate My Idea</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-3 border border-stone-300 hover:bg-white/50 text-stone-600 rounded-xl"
                title="Clear blueprint inputs"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

        {/* Right column: grading results reports card */}
        <div className="space-y-4">
          {reportResult ? (
            <div className="bg-[#E6ECF2] p-5 rounded-2xl border border-[#2B5B84]/15 space-y-5">
              
              {/* Score header section */}
              <div className="flex items-center justify-between border-b border-[#2B5B84]/15 pb-4">
                <div>
                  <span className="text-xs uppercase font-bold text-slate-500 block">Venture Viability Rating</span>
                  <span className="text-sm font-sans text-[#1E354A] block italic mt-0.5">Report output summary</span>
                </div>
                
                {/* Viability ring mockup */}
                <div className="flex items-center space-x-3 bg-white px-3.5 py-1.5 rounded-xl border">
                  <span className="text-xl font-mono font-black text-emerald-700">{reportResult.viabilityScore}%</span>
                  <div className="w-3 h-3 bg-emerald-500 rounded-full animate-ping"></div>
                </div>
              </div>

              {/* Layout components */}
              <div className="space-y-4 text-xs font-sans text-stone-800">
                
                {/* Competitors Check map */}
                <div className="space-y-1.5">
                  <span className="font-bold text-[#225588] uppercase block tracking-wider flex items-center space-x-1">
                    <GitCompare className="w-3.5 h-3.5 text-[#225588]" />
                    <span>Competitive Mapping:</span>
                  </span>
                  <div className="bg-white/70 rounded-xl p-3 border space-y-2">
                    {reportResult.competitormap && reportResult.competitormap.map((cmp: any, i: number) => (
                      <div key={i} className="border-b last:border-0 pb-1.5 last:pb-0">
                        <strong className="text-[#1E354A] block">{cmp.name}</strong>
                        <p className="text-[11px] text-[#1E354A]/80 leading-relaxed">{cmp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Major Hazards Checklist */}
                <div className="space-y-1.5">
                  <span className="font-bold text-red-700 uppercase block tracking-wider flex items-center space-x-1">
                    <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                    <span>Top Severe Risks identified:</span>
                  </span>
                  <div className="bg-white/70 rounded-xl p-3 border border-red-100 space-y-1 pl-5">
                    <ul className="list-decimal text-[11px] text-stone-700 space-y-1">
                      {reportResult.risks && reportResult.risks.map((r: string, i: number) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Pivot Options */}
                <div className="space-y-1.5">
                  <span className="font-bold text-emerald-800 uppercase block tracking-wider flex items-center space-x-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>3 Value Pivots suggestions:</span>
                  </span>
                  <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-200">
                    <ul className="list-disc list-inside space-y-1 text-emerald-950 font-sans leading-relaxed text-[11px]">
                      {reportResult.pivots && reportResult.pivots.map((pvt: string, i: number) => (
                        <li key={i}>{pvt}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Asset Cost estimate details */}
                <div className="p-3 bg-white rounded-xl border flex items-center justify-between text-[11px] font-sans">
                  <div className="flex items-center space-x-2">
                    <PiggyBank className="w-4 h-4 text-[#225588]" />
                    <span className="font-bold text-[#1E354A]">Frugal Cost estimation:</span>
                  </div>
                  <span className="font-mono font-bold uppercase bg-[#E6ECF2] px-2.5 py-1 rounded text-[#225588]">
                    {reportResult.startingCost?.level?.toUpperCase()}: {reportResult.startingCost?.estimate}
                  </span>
                </div>

                {/* Target first customer */}
                <div className="p-3 bg-white rounded-xl border border-dashed flex flex-col space-y-1 text-[11px] font-sans">
                  <span className="font-bold text-[#225588] uppercase block tracking-wider flex items-center space-x-1">
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Target early adopter first customer:</span>
                  </span>
                  <p className="text-stone-600 pl-4">{reportResult.firstCustomer}</p>
                </div>

              </div>

            </div>
          ) : (
            <div className="bg-[#E6ECF2] p-8 rounded-2xl border border-dashed border-[#2B5B84]/20 text-center flex flex-col items-center justify-center min-h-[400px]">
              <div className="p-3.5 bg-white rounded-full shadow-inner mb-3">
                <Lightbulb className="w-8 h-8 text-amber-400" />
              </div>
              <span className="text-sm font-semibold text-[#1E354A]">No Active Grader Report</span>
              <p className="text-xs text-stone-500 mt-1 max-w-xs leading-relaxed">
                Add your business concept blueprint and parameters on the left pane and select "Validate My Idea" to prompt the Gemini Advisor.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* History panel */}
      {historyReports.length > 0 && (
        <div className="bg-[#E6ECF2] rounded-2xl p-5 border border-[#2B5B84]/10 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-[#1E354A]/80 block">Archived Blueprint Gradings</span>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {historyReports.map((item, idx) => (
              <div 
                key={idx} 
                className="bg-white p-3.5 rounded-xl border border-stone-200 cursor-pointer shadow-sm hover:border-[#225588] transition-colors flex flex-col justify-between"
                onClick={() => setReportResult(item.validationReport)}
              >
                <div>
                  <span className="text-[10px] font-mono font-bold bg-[#E6ECF2] text-[#225588] px-1.5 py-0.5 rounded">
                    Viability: {item.viabilityScore}%
                  </span>
                  <p className="text-xs font-semibold text-[#1E354A] mt-2 line-clamp-3">
                    "{item.ideaText}"
                  </p>
                </div>
                <span className="text-[9px] text-[#1E354A]/40 mt-3 block">{new Date(item.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
