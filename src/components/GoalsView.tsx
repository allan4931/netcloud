/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Target, 
  Plus, 
  Trash2, 
  Calendar, 
  Loader2, 
  Check, 
  PiggyBank, 
  CheckCircle2 
} from 'lucide-react';

interface Goal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
  status: "active" | "completed" | "failed";
}

interface GoalsViewProps {
  userId: string;
}

export default function GoalsView({ userId }: GoalsViewProps) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [deadline, setDeadline] = useState('');

  // Increment widget states
  const [incrementGoalId, setIncrementGoalId] = useState<string | null>(null);
  const [incrementValue, setIncrementValue] = useState('');

  const fetchGoals = async () => {
    try {
      const res = await fetch(`/api/goals?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setGoals(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [userId]);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !targetAmount || parseFloat(targetAmount) <= 0) {
      alert("Name and positive target is required.");
      return;
    }

    setAdding(true);
    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          name,
          targetAmount: parseFloat(targetAmount),
          savedAmount: savedAmount ? parseFloat(savedAmount) : 0,
          deadline: deadline || new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0]
        })
      });

      if (res.ok) {
        const created = await res.json();
        setGoals((prev) => [...prev, created]);
        setName('');
        setTargetAmount('');
        setSavedAmount('');
        setDeadline('');
      } else {
        const err = await res.json();
        alert(err.error || "Failed to set up savings target");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (!confirm("Are you sure you want to retire this savings target?")) return;
    try {
      const res = await fetch(`/api/goals/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setGoals((prev) => prev.filter((g) => g.id !== id));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleIncrementSaved = async (goal: Goal) => {
    const value = parseFloat(incrementValue);
    if (isNaN(value) || value <= 0) {
      alert("Please specify a valid dollar value to fund.");
      return;
    }

    try {
      const targetSaved = goal.savedAmount + value;
      const res = await fetch(`/api/goals/${goal.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ savedAmount: targetSaved })
      });

      if (res.ok) {
        const updated = await res.json();
        setGoals((prev) => prev.map((g) => g.id === goal.id ? updated : g));
        setIncrementGoalId(null);
        setIncrementValue('');
      } else {
        const err = await res.json();
        alert(err.error || "Unable to save target record increase");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getGoalAiMessage = (goal: Goal) => {
    const pct = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100)) || 0;
    const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
    if (pct >= 100) {
      return `Target accomplished entirely! Funds are liquid and fully disposable. Transfer to capital ledger when needed.`;
    }
    if (pct < 10) {
      return `Starting out. A small electricity purchase or solar adapter accessory transaction might comfortably yield the base funding of $${remaining} needed.`;
    }
    if (pct < 50) {
      return `Target is progressing. Keep logging sales manual entries regularly to track available micro-capital flow vectors.`;
    }
    if (pct < 90) {
      return `${pct}% reached! On-track milestone alerted. Standard savings and overhead reductions will cover the remaining $${remaining} easily.`;
    }
    return `Nearly there! Only $${remaining} needed. Consider a quick technical solar installation or gadgets repair cycle to finalize this!`;
  };

  return (
    <div className="space-y-6 text-white font-sans">
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-zinc-900/40 text-white p-5 rounded-2xl border border-white/5 space-y-3 sm:space-y-0">
        <div>
          <h4 className="font-bold text-base text-white flex items-center space-x-2">
            <Target className="w-5 h-5 text-blue-500" />
            <span>Personal Financial Savings Targets</span>
          </h4>
          <p className="text-zinc-400 text-xs mt-1">Outline and fund long-term business goals and cash reserves buffers</p>
        </div>
        <span className="text-xs font-mono font-semibold bg-zinc-950/80 border border-white/10 px-3 py-1.5 rounded-xl text-blue-400">
          Up to 5 active targets allowed
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Add Target goals */}
        <div className="bg-zinc-900/40 rounded-2xl p-6 border border-white/5 h-fit space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono block">Establish target savings</span>
          
          <form onSubmit={handleCreateGoal} className="space-y-4">
            <div>
              <label className="block text-[10px] uppercase font-bold text-zinc-450 mb-1.5 font-mono">Objective Name</label>
              <input
                id="goal-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Save for backup solar inverter"
                className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-sans"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-455 mb-1.5 font-mono">Target (USD)</label>
                <input
                  id="goal-target-input"
                  type="number"
                  required
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  placeholder="850"
                  className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-455 mb-1.5 font-mono">Initial base ($)</label>
                <input
                  type="number"
                  value={savedAmount}
                  onChange={(e) => setSavedAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-zinc-450 mb-1.5 font-mono">Target Date</label>
              <input
                id="goal-deadline-input"
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <button
              id="goal-create-btn"
              type="submit"
              disabled={adding || goals.length >= 5}
              className="w-full py-2.5 bg-white text-zinc-950 hover:bg-stone-200 font-bold text-xs rounded-xl shadow cursor-pointer transition-all flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-50"
            >
              {adding ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-950" />
                  <span>Configuring target cells...</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>Establish Savings Goal</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right column: goals checklists display */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-zinc-900/40 border border-white/5 rounded-2xl space-y-2">
              <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
              <span className="text-xs text-zinc-400 font-semibold font-mono">Inspecting savings targets...</span>
            </div>
          ) : goals.length > 0 ? (
            <div className="space-y-4">
              {goals.map((goal) => {
                const percentage = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100)) || 0;
                return (
                  <div key={goal.id} className="bg-zinc-900/40 rounded-2xl p-5 border border-white/5 shadow-sm space-y-4">
                    
                    {/* Header line */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-xs text-white flex items-center space-x-2">
                          <CheckCircle2 className={`w-4 h-4 ${percentage >= 100 ? 'text-emerald-400' : 'text-blue-500'}`} />
                          <span>{goal.name}</span>
                        </h4>
                        <div className="flex items-center space-x-2 text-[10px] text-zinc-400 font-mono mt-1.5">
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Deadline: {goal.deadline}</span>
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteGoal(goal.id)}
                        className="p-1.5 hover:bg-rose-950/20 text-rose-400 rounded-lg transition-colors cursor-pointer"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Progress indicators */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-zinc-400 font-semibold text-[11px]">${goal.savedAmount} saved of ${goal.targetAmount}</span>
                        <span className="font-bold text-white bg-zinc-950 border border-white/10 px-1.5 py-0.5 rounded-lg shadow-sm">{percentage}%</span>
                      </div>
                      <div className="w-full bg-zinc-950 border border-white/5 rounded-full h-3 overflow-hidden">
                        <div 
                          className="bg-blue-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>

                    {/* Increment widget or advisory advice */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                      
                      {/* Left: NetCloud advisory tip */}
                      <p className="text-[11px] font-sans leading-relaxed text-zinc-400 italic bg-zinc-950 border border-white/5 p-3 rounded-xl">
                        {getGoalAiMessage(goal)}
                      </p>

                      {/* Right: increment tools */}
                      {incrementGoalId === goal.id ? (
                        <div className="flex items-center space-x-2 bg-zinc-950/80 p-1.5 rounded-xl border border-white/10">
                          <input
                            type="number"
                            placeholder="Add USD"
                            value={incrementValue}
                            onChange={(e) => setIncrementValue(e.target.value)}
                            className="flex-1 px-2.5 py-1 bg-zinc-900 text-xs outline-none border border-white/5 rounded-lg font-mono text-white focus:border-blue-500"
                          />
                          <button
                            type="button"
                            onClick={() => handleIncrementSaved(goal)}
                            className="p-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-xs cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setIncrementGoalId(null)}
                            className="px-2 py-1.5 hover:bg-zinc-900 text-zinc-400 rounded-lg text-[10px] font-mono"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIncrementGoalId(goal.id)}
                          className="py-2 px-3 bg-zinc-950 text-white hover:bg-zinc-900 rounded-xl text-xs font-semibold text-center flex items-center justify-center space-x-2 shadow-sm border border-white/10 cursor-pointer"
                        >
                          <PiggyBank className="w-3.5 h-3.5 text-blue-500" />
                          <span>Fund Savings Goal</span>
                        </button>
                      )}

                    </div>

                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 bg-zinc-900/10 border border-dashed border-white/10 rounded-2xl text-zinc-400 font-sans italic space-y-4">
              <div className="p-3 bg-zinc-950 rounded-full border border-white/5">
                <Target className="w-6 h-6 text-zinc-600" />
              </div>
              <p className="text-xs">No savings targets created yet. Establish goal metrics in the left pane.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
