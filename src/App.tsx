/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar, { ViewType } from './components/Sidebar';
import TransactionEntry from './components/TransactionEntry';
import ReportsView from './components/ReportsView';
import PredictionsView from './components/PredictionsView';
import StartupValidator from './components/StartupValidator';
import GoalsView from './components/GoalsView';
import SupportView from './components/SupportView';
import NetChatBox from './components/NetChatBox';
import { 
  Plus, 
  Receipt, 
  Lightbulb, 
  TrendingUp, 
  TrendingDown, 
  Sparkles,
  Check, 
  Lock, 
  UserPlus, 
  X, 
  User, 
  Smartphone,
  Info,
  Calendar,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
  Clock,
  Loader2,
  Cloud,
  LineChart,
  LifeBuoy
} from 'lucide-react';
import { Transaction, AdviceItem, User as UserType } from './types';
import netcloudLogo from './assets/images/netcloud_logo_1779807267724.png';

export default function App() {
  // Authentication states
  const [currentUser, setCurrentUser] = useState<UserType | null>({
    id: 'user-1',
    email: 'owner@netcloud.com',
    businessName: 'ZimboTech Gadget Repair & Solar',
    createdAt: '2026-01-01T08:00:00Z',
    twoFactorEnabled: false
  });

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot' | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [twoFactorToggle, setTwoFactorToggle] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');
  const [googleDirectLoading, setGoogleDirectLoading] = useState(false);

  // Core Ledger states
  const [activeView, setActiveView] = useState<ViewType>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [adviceList, setAdviceList] = useState<AdviceItem[]>([]);
  const [txLoading, setTxLoading] = useState(false);
  const [submittingManual, setSubmittingManual] = useState(false);

  // Shortcut dashboard actions states
  const [dashboardSuccessText, setDashboardSuccessText] = useState('');

  // Fetch Transactions on user login
  const fetchTransactions = async () => {
    if (!currentUser) return;
    setTxLoading(true);
    try {
      const res = await fetch(`/api/transactions?userId=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setTransactions(data);
      }
    } catch (e) {
      console.error("Ledger fetch fail", e);
    } finally {
      setTxLoading(false);
    }
  };

  // Fetch AI Financial Advice history
  const fetchAdvice = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/advice?userId=${currentUser.id}`);
      if (res.ok) {
        const data = await res.json();
        setAdviceList(data);
      }
    } catch (e) {
      console.warn(e);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchTransactions();
      fetchAdvice();
    }
  }, [currentUser]);

  // Handle addition of a transaction
  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions(prev => [newTx, ...prev]);
    // Optionally trigger new advice generation on large counts
    if (transactions.length % 3 === 0) {
      triggerNewAdvice();
    }
  };

  const triggerNewAdvice = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/advice/new', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (res.ok) {
        fetchAdvice();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleHelpfulAdvice = async (id: string, helpful: boolean) => {
    try {
      const res = await fetch(`/api/advice/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ helpful })
      });
      if (res.ok) {
        fetchAdvice();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDismissAdvice = async (id: string) => {
    try {
      const res = await fetch(`/api/advice/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dismissed: true })
      });
      if (res.ok) {
        fetchAdvice();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Auth Operations
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (!email || !password) {
      setAuthError('Email and Password are required.');
      return;
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        setAuthMode(null);
        setAuthSuccess('Login successful!');
      } else {
        const data = await res.json();
        setAuthError(data.error || 'Invalid credentials.');
      }
    } catch (err) {
      setAuthError('Could not connect to the remote security service.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (!email || !password || !businessName) {
      setAuthError('All registration fields are required.');
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, businessName })
      });

      if (res.ok) {
        const data = await res.json();
        setAuthSuccess('Registration successful! Please login with your credentials.');
        setAuthMode('login');
      } else {
        const data = await res.json();
        setAuthError(data.error || 'Could not validate registry details.');
      }
    } catch (err) {
      setAuthError('Network timeout while enrolling user.');
    }
  };

  const handleGoogleAuth = () => {
    setAuthError('');
    setAuthSuccess('');
    setShowGoogleChooser(true);
  };

  const handleConfirmGoogleAuth = async (selectedEmail: string, selectedName: string) => {
    if (!selectedEmail) return;
    setGoogleDirectLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: selectedEmail, 
          name: selectedName || selectedEmail.split('@')[0]
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        setAuthMode(null);
        setShowGoogleChooser(false);
        setAuthSuccess('Sign in with Google successful and connection secured!');
      } else {
        const data = await res.json();
        setAuthError(data.error || 'Failed to authenticate with Google accounts.');
      }
    } catch (err) {
      setAuthError('Could not securely hook into Google security servers.');
    } finally {
      setGoogleDirectLoading(false);
    }
  };

  const handleToggle2FA = async () => {
    if (!currentUser) return;
    const targetState = !twoFactorToggle;
    try {
      const res = await fetch('/api/auth/toggle-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, enabled: targetState })
      });
      if (res.ok) {
        const data = await res.json();
        setTwoFactorToggle(data.twoFactorEnabled);
        setCurrentUser(prev => prev ? { ...prev, twoFactorEnabled: data.twoFactorEnabled } : null);
        setDashboardSuccessText(`Two-Factor Authentication turned ${targetState ? 'on' : 'off'} successfully!`);
        setTimeout(() => setDashboardSuccessText(''), 4000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Aggregate Metrics Calculations with modern dashboard
  const todayStr = new Date().toISOString().split('T')[0];
  const thisMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const lastMonthStart = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);
  const lastMonthEnd = new Date(new Date().getFullYear(), new Date().getMonth(), 0);

  let todaySales = 0;
  let todayExpenses = 0;
  let thisMonthSales = 0;
  let thisMonthExpenses = 0;
  let lastMonthSales = 0;
  let lastMonthExpenses = 0;

  transactions.forEach((tx) => {
    const txDate = new Date(tx.transactionDate);
    const amt = tx.amount;

    if (tx.transactionDate === todayStr) {
      if (tx.type === 'income') todaySales += amt;
      else todayExpenses += amt;
    }

    if (txDate >= thisMonthStart) {
      if (tx.type === 'income') thisMonthSales += amt;
      else thisMonthExpenses += amt;
    }

    if (txDate >= lastMonthStart && txDate <= lastMonthEnd) {
      if (tx.type === 'income') lastMonthSales += amt;
      else lastMonthExpenses += amt;
    }
  });

  const todayNetCash = todaySales - todayExpenses;
  const thisMonthProfit = thisMonthSales - thisMonthExpenses;
  const lastMonthProfit = lastMonthSales - lastMonthExpenses;

  // Percentage Change calculations
  let percentChange = 0;
  if (lastMonthProfit > 0) {
    percentChange = Math.round(((thisMonthProfit - lastMonthProfit) / lastMonthProfit) * 100);
  } else if (lastMonthProfit === 0 && thisMonthProfit > 0) {
    percentChange = 100;
  }

  // Handle Demo DB recovery trigger
  const handleDemoRestore = async () => {
    if (confirm("Reset current records state back to demo startup defaults?")) {
      fsResetConfirm();
    }
  };

  const fsResetConfirm = () => {
    // Delete files and refresh
    setTransactions([]);
    setAdviceList([]);
    setCurrentUser({
      id: 'user-1',
      email: 'owner@netcloud.com',
      businessName: 'ZimboTech Gadget Repair & Solar',
      createdAt: '2026-01-01T08:00:00Z',
      twoFactorEnabled: false
    });
    setDashboardSuccessText("Demo Ledger Reset Successfully!");
    setTimeout(() => setDashboardSuccessText(''), 3000);
  };

  return (
    <div className="min-h-screen bg-[#09090B] flex flex-col font-sans antialiased text-white select-none">
      
      {/* Dynamic Header */}
      <Header
        user={currentUser}
        onLogout={() => {
          setCurrentUser(null);
          setTransactions([]);
          setAdviceList([]);
        }}
        onLoginClick={() => setAuthMode('login')}
      />

      {currentUser ? (
        <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto p-4 lg:p-6 gap-6">
          
          {/* Collapsible Sidebar */}
          <Sidebar
            activeView={activeView}
            onChangeView={setActiveView}
            transactionsCount={transactions.length}
          />

          {/* Core workspace center pane */}
          <main className="flex-1 flex flex-col pr-1 space-y-6">
            
            {dashboardSuccessText && (
              <div className="bg-zinc-900 text-white py-3.5 px-4 rounded-xl border border-white/10 flex items-center space-x-2 animate-bounce">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold">{dashboardSuccessText}</span>
              </div>
            )}

            {activeView === 'dashboard' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                
                {/* 1. Welcome Card (Col span 2) */}
                <div className="lg:col-span-2 flex flex-col justify-between p-6 bg-transparent border border-white/5 rounded-2xl select-none min-h-[160px]">
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight font-sans">Good morning, {currentUser.businessName}!</h2>
                    <p className="text-xs text-zinc-400 mt-1 font-sans">"Grow your business better with AI"</p>
                  </div>
                  <div className="mt-8 flex items-center justify-between">
                    {/* 2FA Toggler widget */}
                    <div className="flex items-center space-x-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl shadow-inner">
                      <Smartphone className="w-3.5 h-3.5 text-blue-500" />
                      <span className="text-xs font-semibold text-white/80">Two-Factor:</span>
                      <button
                        id="toggle-2fa-btn"
                        onClick={handleToggle2FA}
                        className={`text-[9px] uppercase font-mono font-bold px-2 py-0.5 rounded transition-colors ${
                          twoFactorToggle ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-white/10 text-white/60 border border-white/15'
                        }`}
                      >
                        {twoFactorToggle ? 'Active (SMS)' : 'Inactive'}
                      </button>
                    </div>
                    <div className="text-[10px] text-white/40 font-mono hidden sm:block">ID: NC-4820-SYS</div>
                  </div>
                </div>

                {/* 2. Today's Balance Card (Col span 1) */}
                <div className="bg-white text-zinc-950 p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between select-none hover:scale-[1.01] transition-all">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 font-mono block">Today's Balance</span>
                    <div className="flex items-baseline space-x-1.5 mt-2">
                       <span className="text-2xl font-mono font-bold tracking-tight text-zinc-950">${todayNetCash.toFixed(2)}</span>
                       <span className="text-[10px] font-semibold text-zinc-500 uppercase">Net Surplus</span>
                    </div>
                  </div>
                  <div className="mt-6 border-t border-zinc-150 pt-3 text-[10px] text-zinc-500 flex justify-between font-medium">
                    <span>Sales: ${todaySales.toFixed(2)}</span>
                    <span>Spent: <span className="text-red-500">${todayExpenses.toFixed(2)}</span></span>
                  </div>
                </div>

                {/* 3. Profit Snapshot Card (Col span 1) */}
                <div className="bg-white text-zinc-950 p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between select-none hover:scale-[1.01] transition-all font-sans">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 font-mono block">Profit Snapshot</span>
                    <div className="flex items-baseline space-x-1.5 mt-2">
                       <span className="text-2xl font-mono font-bold tracking-tight text-zinc-950">${thisMonthProfit.toFixed(2)}</span>
                       <span className="text-[10px] font-semibold text-zinc-500 uppercase">This Month</span>
                    </div>
                  </div>
                  <div className="mt-6 border-t border-zinc-150 pt-3 flex items-center justify-between text-[10px] font-medium text-zinc-500">
                    <span>Prev: ${lastMonthProfit.toFixed(2)}</span>
                    <span className={`flex items-center space-x-0.5 font-bold ${percentChange >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {percentChange >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      <span>{percentChange}%</span>
                    </span>
                  </div>
                </div>

                {/* 4. Profit Prediction (30 Days) Preview (Col span 2) */}
                <div className="lg:col-span-2 bg-zinc-900/40 border border-white/5 text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between font-sans">
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider font-bold text-white/40 font-mono block">Profit Prediction (30 Days)</span>
                      <span className="text-[11px] text-white/60 mt-0.5 block font-medium">Forecasted confidence path styled by NetCloud AI</span>
                    </div>
                    <LineChart className="w-4 h-4 text-blue-500 animate-pulse" />
                  </div>
                  <div className="flex-1 flex flex-col justify-between my-3">
                    <div className="h-16 border-l border-b border-white/5 relative my-2">
                      <svg viewBox="0 0 100 40" className="w-full h-full overflow-visible">
                        <path d="M 0 32 Q 25 28, 50 16 T 100 6" fill="none" stroke="#3B82F6" strokeWidth="2" />
                        <path d="M 50 16 T 100 12" fill="none" stroke="#3B82F6" strokeWidth="1" strokeDasharray="3" opacity="0.5" />
                        <circle cx="0" cy="32" r="1.5" fill="#3B82F6" />
                        <circle cx="50" cy="16" r="1.5" fill="#3B82F6" />
                        <circle cx="100" cy="6" r="1.5" fill="#3B82F6" />
                      </svg>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <div>
                        <span className="text-xs font-bold text-blue-400 block pb-0.5">Estimated Surplus: $4,200 - $5,100</span>
                        <p className="text-[9px] text-white/40 font-medium">85% confidence based on seasonal behaviors.</p>
                      </div>
                      <button
                        id="dashboard-goto-predict-btn"
                        onClick={() => setActiveView('predictions')}
                        className="px-3 py-1.5 bg-white text-zinc-950 text-[10px] font-bold rounded-lg cursor-pointer hover:bg-stone-200 transition-all shadow"
                      >
                        View Detailed Forecast
                      </button>
                    </div>
                  </div>
                </div>

                {/* 5. Recent Bookings Card (Col span 2) */}
                <div className="lg:col-span-2 bg-zinc-900/40 border border-white/5 p-5 rounded-2xl shadow-sm space-y-3 text-white font-sans">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider font-bold text-white/40 font-mono block">Recent Bookings</span>
                      <p className="text-[10px] text-white/40 font-medium">Last 5 secure ledger entries</p>
                    </div>
                    <button
                      id="dashboard-see-all-tx"
                      onClick={() => setActiveView('transactions')}
                      className="text-xs text-blue-400 font-bold hover:underline cursor-pointer"
                    >
                      See All ({transactions.length})
                    </button>
                  </div>

                  {txLoading ? (
                    <div className="text-center py-8">
                      <Loader2 className="w-5 h-5 animate-spin mx-auto text-blue-500" />
                    </div>
                  ) : transactions.length > 0 ? (
                    <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                      {transactions.slice(0, 5).map((tx) => (
                        <div key={tx.id} className="bg-black/30 p-2.5 rounded-xl border border-white/5 flex items-center justify-between shadow-sm hover:translate-x-0.5 transition-transform duration-100">
                          <div className="flex items-center space-x-2.5">
                            <span className={`w-2 h-2 rounded-full ${tx.type === 'income' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                            <div>
                              <span className="font-bold text-xs text-white block truncate max-w-[150px] sm:max-w-[220px]">{tx.description || tx.category}</span>
                              <div className="flex items-center space-x-1 text-[9px] text-white/40 font-medium mt-0.5">
                                <span>{tx.category}</span>
                                <span>•</span>
                                <span>{tx.transactionDate}</span>
                                <span>•</span>
                                <span className="uppercase font-mono bg-white/5 text-blue-400 px-1 rounded-[3px] text-[8px]">{tx.source}</span>
                              </div>
                            </div>
                          </div>
                          <span className={`font-mono text-xs font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {tx.type === 'income' ? '+' : '-'}${tx.amount.toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-white/30 italic text-xs font-mono">
                      No transactions recorded yet.
                    </div>
                  )}
                </div>

                {/* 6. Quick Operations Bento Card (Col span 2) */}
                <div className="lg:col-span-2 bg-zinc-900/40 border border-white/5 p-5 rounded-2xl shadow-sm space-y-3 text-white font-sans">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-white/40 font-mono block">Quick Operations</span>
                  <div className="grid grid-cols-2 gap-3">
                    
                    <button
                      id="shortcut-input-tx"
                      onClick={() => setActiveView('transactions')}
                      className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl shadow-sm text-left flex flex-col justify-between h-20 transition-all select-none cursor-pointer"
                    >
                      <Plus className="w-4 h-4 text-blue-500" />
                      <span className="text-xs font-bold font-sans">Add Income/Expense</span>
                    </button>

                    <button
                      id="shortcut-report-excel"
                      onClick={() => setActiveView('reports')}
                      className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl shadow-sm text-left flex flex-col justify-between h-20 transition-all select-none cursor-pointer"
                    >
                      <Receipt className="w-4 h-4 text-blue-500" />
                      <span className="text-xs font-bold font-sans">Financial Reports</span>
                    </button>

                    <button
                      id="shortcut-validate"
                      onClick={() => setActiveView('validate-idea')}
                      className="p-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl shadow-sm text-left flex flex-col justify-between h-20 transition-all select-none cursor-pointer"
                    >
                      <Lightbulb className="w-4 h-4 text-amber-400 animate-pulse" />
                      <span className="text-xs font-bold font-sans">Validate Startup Idea</span>
                    </button>

                    <button
                      id="shortcut-restore-demo"
                      onClick={handleDemoRestore}
                      className="p-3 bg-white/5 hover:bg-rose-950/20 border border-white/10 text-rose-450 hover:text-rose-350 rounded-xl shadow-sm text-left flex flex-col justify-between h-20 transition-all select-none cursor-pointer font-sans"
                    >
                      <RefreshCw className="w-4 h-4 text-rose-500" />
                      <span className="text-xs font-bold font-sans">Reset Ledger Defaults</span>
                    </button>

                  </div>
                </div>

                {/* 7. AI Assistant Tip Card (Col span 2) */}
                <div className="lg:col-span-2 bg-white text-zinc-900 border border-zinc-200 p-5 rounded-2xl shadow-sm flex flex-col justify-between font-sans">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-400 flex items-center space-x-1 font-mono">
                      <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-spin" style={{ animationDuration: '4s' }} />
                      <span>NetCloud AI Tip of the Day</span>
                    </span>
                    <p className="mt-3.5 text-xs text-zinc-805 leading-relaxed font-sans min-h-[50px]">
                      {adviceList.length > 0 
                        ? adviceList[0].message
                        : "Input more transaction logs using Voice/Forms to generate tailored cash flow and utility strategies."
                      }
                    </p>
                  </div>

                  <div className="mt-6 pt-3.5 border-t border-zinc-150 flex items-center justify-between text-[11px]">
                    <button
                      id="dashboard-see-advice-btn"
                      onClick={() => triggerNewAdvice()}
                      className="text-blue-600 hover:text-blue-800 font-bold flex items-center space-x-1 cursor-pointer"
                    >
                      <span>Generate New Advice</span>
                      <span>→</span>
                    </button>

                    {adviceList.length > 0 && (
                      <div className="flex space-x-3 text-zinc-500 font-semibold shadow-sm text-[10px]">
                        <button
                          type="button"
                          onClick={() => handleHelpfulAdvice(adviceList[0].id, true)}
                          className={`flex items-center space-x-1 ${adviceList[0].helpful ? 'text-emerald-650' : 'hover:text-zinc-800'}`}
                        >
                          <span>{adviceList[0].helpful ? '✓ Upvoted' : 'Helpful'}</span>
                          <span className="text-[9px] opacity-75">({adviceList[0].helpfulCount})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDismissAdvice(adviceList[0].id)}
                          className="hover:text-rose-600 text-zinc-400"
                        >
                          Dismiss
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}

            {activeView === 'transactions' && (
              <div className="space-y-6 animate-in fade-in duration-200">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">Operational Ledger Entry</h2>
                  <p className="text-xs text-zinc-400">Record sales receipts and outgoings through forms, voice cues, or cameras</p>
                </div>
                
                <TransactionEntry
                  userId={currentUser.id}
                  onAddTransaction={handleAddTransaction}
                />

                {/* Ledger dynamic search grid */}
                <div className="bg-zinc-900/40 p-5 rounded-2xl border border-white/5 space-y-4 mt-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono block">Full Audit Transaction Register</span>
                  <div className="overflow-x-auto text-[11px] font-sans text-zinc-300 bg-black/45 rounded-xl border border-white/5">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-zinc-950 border-b border-white/10 text-zinc-400 font-semibold font-mono text-[10px] uppercase tracking-wider">
                          <th className="p-3">Date</th>
                          <th className="p-3">Type</th>
                          <th className="p-3">Category</th>
                          <th className="p-3">Description</th>
                          <th className="p-3 font-mono text-center">Channel</th>
                          <th className="p-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((tx) => (
                          <tr key={tx.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                            <td className="p-3 font-mono text-zinc-400">{tx.transactionDate}</td>
                            <td className="p-3">
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${
                                tx.type === 'income' 
                                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/40' 
                                  : 'bg-rose-950/40 text-rose-400 border-rose-900/40'
                              }`}>
                                {tx.type}
                              </span>
                            </td>
                            <td className="p-3 font-semibold text-white">{tx.category}</td>
                            <td className="p-3 text-zinc-400">{tx.description || '-'}</td>
                            <td className="p-3 font-mono text-[9px] uppercase text-center text-zinc-500">{tx.source}</td>
                            <td className={`p-3 text-right font-mono font-bold ${tx.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                              ${tx.amount.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                        {transactions.length === 0 && (
                          <tr>
                            <td colSpan={6} className="p-6 text-center text-zinc-500 italic">No transactions indexed. Submit records above.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {activeView === 'reports' && (
              <ReportsView
                transactions={transactions}
                businessName={currentUser.businessName}
              />
            )}

            {activeView === 'predictions' && (
              <PredictionsView
                userId={currentUser.id}
              />
            )}

            {activeView === 'validate-idea' && (
              <StartupValidator
                userId={currentUser.id}
              />
            )}

            {activeView === 'goals' && (
              <GoalsView
                userId={currentUser.id}
              />
            )}

            {activeView === 'support' && (
              <SupportView
                userId={currentUser.id}
                userEmail={currentUser.email}
              />
            )}

            {/* Float conversational NetChat */}
            <NetChatBox userId={currentUser.id} />

          </main>
        </div>
      ) : (
        /* Explicit secure Auth Screen backdrop modal design */
        <div className="flex-1 flex items-center justify-center p-4 min-h-[500px]">
          <div className="w-full max-w-md bg-zinc-900 border border-white/10 rounded-3xl p-8 shadow-xl text-white space-y-6 animate-in fade-in zoom-in-95 duration-200">
            
            {/* Logo and Tagline block - Premium Wordmark */}
            <div className="text-center space-y-3 select-none flex flex-col items-center">
              <div className="relative group flex items-center justify-center p-3 bg-white/5 border border-white/10 rounded-2xl shadow-inner">
                <img
                  src={netcloudLogo}
                  alt="NetCloud Logo"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 object-contain transition-transform group-hover:rotate-6 duration-300"
                />
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white font-sans">
                Net<span className="text-[#225588]">Cloud</span>
              </h2>
              <p className="text-xs text-zinc-400 font-sans">"Grow your business better with AI"</p>
            </div>

            {authMode === 'register' ? (
              <form onSubmit={handleRegister} className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">Create your secure business account</span>
                
                {authError && <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-200 rounded-lg text-xs leading-relaxed">{authError}</div>}
                {authSuccess && <div className="p-3 bg-zinc-800 border border-white/10 text-emerald-300 rounded-lg text-xs leading-relaxed">{authSuccess}</div>}

                <div>
                  <label className="block text-xs uppercase font-semibold tracking-wider text-zinc-400 mb-1">Business Name</label>
                  <input
                    id="register-business-input"
                    type="text"
                    required
                    placeholder="e.g. Sunshine Foods & Retail"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-semibold tracking-wider text-zinc-400 mb-1">Email Address</label>
                  <input
                    id="register-email-input"
                    type="type"
                    required
                    placeholder="owner@netcloud.africa"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-sans"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-semibold tracking-wider text-zinc-400 mb-1">Strong Password</label>
                  <input
                    id="register-password-input"
                    type="password"
                    required
                    placeholder="Min 8 chars, 1 number, 1 special sym"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>

                <button
                  id="register-submit-btn"
                  type="submit"
                  className="w-full py-2.5 bg-white text-zinc-950 font-bold text-xs rounded-xl shadow hover:bg-stone-200 transition-all cursor-pointer text-center"
                >
                  Register Business Organization
                </button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/10" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-zinc-900 px-2 text-zinc-500 font-mono text-[9px]">Or continue with</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={googleLoading}
                  onClick={handleGoogleAuth}
                  className="w-full py-2.5 border border-white/10 bg-zinc-950/40 hover:bg-white/5 text-white font-medium text-xs rounded-xl shadow transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                >
                  {googleLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                  ) : (
                    <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.984 0-.743-.08-1.31-.176-1.871l-10.617-.34z"/>
                    </svg>
                  )}
                  <span>{googleLoading ? 'Connecting to Google Account...' : 'Sign Up with Google'}</span>
                </button>

                <div className="text-center text-xs pt-2">
                  <span className="text-zinc-500">Already have an organization?</span>{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError('');
                      setAuthMode('login');
                    }}
                    className="text-blue-450 font-bold hover:underline"
                  >
                    Login here
                  </button>
                </div>
              </form>
            ) : authMode === 'forgot' ? (
              <div className="space-y-4 font-sans">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">Reset Admin password</span>
                <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                  Enter your email address to prompt an analytical password override packet link on NetCloud's secure mail server.
                </p>
                
                <input
                  type="email"
                  placeholder="name@business.com"
                  className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500"
                />

                <button
                  type="button"
                  onClick={() => {
                    alert("A simulated reset request Link was dispatched to your inbox securely.");
                    setAuthMode('login');
                  }}
                  className="w-full py-2.5 bg-white text-zinc-950 font-bold text-xs rounded-xl shadow hover:bg-stone-200 transition-all cursor-pointer text-center font-sans"
                >
                  Dispatched recovery link
                </button>

                <div className="text-center text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => setAuthMode('login')}
                    className="text-blue-450 font-bold hover:underline"
                  >
                    Return to Login view
                  </button>
                </div>
              </div>
            ) : (
              /* Defaults login trigger */
              <form onSubmit={handleLogin} className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 block">Sign In to NetCloud Workspace</span>
                
                {authError && <div className="p-3 bg-rose-950/40 border border-rose-900 text-rose-200 rounded-lg text-xs leading-relaxed">{authError}</div>}
                
                <div className="bg-zinc-950/80 p-3 rounded-xl border border-white/10 text-zinc-300 text-xs font-sans mb-3 select-text">
                  <strong className="font-bold flex items-center space-x-1">
                    <Info className="w-3.5 h-3.5 text-blue-500" />
                    <span>Demo Credentials:</span>
                  </strong>
                  <p className="mt-1 font-mono text-[10px]">Email: <span className="font-bold">owner@netcloud.com</span><br />Password: <span className="font-bold">password123!</span></p>
                </div>

                <div>
                  <label className="block text-xs uppercase font-semibold tracking-wider text-zinc-400 mb-1">Email Address</label>
                  <input
                    id="login-email-input"
                    type="email"
                    required
                    placeholder="owner@netcloud.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase font-semibold tracking-wider text-zinc-400 mb-1">Password</label>
                  <input
                    id="login-password-input"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex justify-between items-center text-xs pb-1">
                  <button
                    type="button"
                    onClick={() => setAuthMode('forgot')}
                    className="text-zinc-500 hover:text-white"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  id="login-submit-btn"
                  type="submit"
                  className="w-full py-2.5 bg-white text-zinc-950 font-bold text-xs rounded-xl shadow hover:bg-stone-200 transition-all cursor-pointer text-center"
                >
                  Enter Accounting Workspace
                </button>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/10" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-zinc-900 px-2 text-zinc-500 font-mono text-[9px]">Or continue with</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={googleLoading}
                  onClick={handleGoogleAuth}
                  className="w-full py-2.5 border border-white/10 bg-zinc-950/40 hover:bg-white/5 text-white font-medium text-xs rounded-xl shadow transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                >
                  {googleLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                  ) : (
                    <svg className="w-4 h-4 text-blue-500" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.984 0-.743-.08-1.31-.176-1.871l-10.617-.34z"/>
                    </svg>
                  )}
                  <span>{googleLoading ? 'Connecting to Google Account...' : 'Sign In with Google'}</span>
                </button>

                <div className="text-center text-xs pt-2">
                  <span className="text-zinc-500">Need a startup space?</span>{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError('');
                      setAuthMode('register');
                    }}
                    className="text-blue-450 font-bold hover:underline"
                  >
                    Register here
                  </button>
                </div>
              </form>
            )}

            {/* Quick Guest check button */}
            <div className="border-t border-white/10 pt-4 text-center select-none">
              <button
                type="button"
                onClick={() => setCurrentUser({
                  id: 'user-1',
                  email: 'owner@netcloud.com',
                  businessName: 'ZimboTech Gadget Repair & Solar',
                  createdAt: '2026-01-01T08:00:00Z',
                  twoFactorEnabled: false
                })}
                className="text-xs text-blue-400 font-bold hover:underline"
              >
                Continue as Demo Owner
              </button>
            </div>

          </div>
        </div>
      )}

      {showGoogleChooser && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-[#fafafa] text-zinc-900 rounded-3xl shadow-2xl p-6 border border-zinc-200 space-y-5 animate-in zoom-in-95 duration-200">
            {/* Google Logo Header */}
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-1.5">
                <svg className="w-5 h-5 text-blue-600" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.984 0-.743-.08-1.31-.176-1.871l-10.617-.34z"/>
                </svg>
                <span className="font-semibold text-zinc-500 font-sans tracking-tight text-xs">Google Accounts</span>
              </div>
              <button 
                type="button" 
                onClick={() => setShowGoogleChooser(false)}
                className="p-1 hover:bg-zinc-200 rounded-full transition-colors cursor-pointer text-zinc-450"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="font-sans font-semibold text-base text-zinc-900 tracking-tight">Choose an account</h3>
              <p className="text-zinc-500 text-xs font-sans">to continue to <span className="font-bold text-zinc-800">NetCloud Secure Workspace</span></p>
            </div>

            {/* List of accounts */}
            <div className="space-y-3">
              <button
                type="button"
                disabled={googleDirectLoading}
                onClick={() => handleConfirmGoogleAuth('allanmarimo455@gmail.com', 'Allan Marimo')}
                className="w-full flex items-center space-x-3 p-3 bg-white hover:bg-zinc-100 border border-zinc-200 rounded-2xl transition-all cursor-pointer text-left disabled:opacity-50"
              >
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold font-sans">
                  AM
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-zinc-900 leading-none">Allan Marimo</p>
                  <p className="text-[10px] text-zinc-500 font-mono mt-0.5 truncate">allanmarimo455@gmail.com</p>
                </div>
                <span className="text-[9px] font-bold text-blue-600 font-mono bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 uppercase tracking-tight">Active Context</span>
              </button>

              <div className="relative my-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-200" />
                </div>
                <div className="relative flex justify-center text-[9px] uppercase">
                  <span className="bg-[#fafafa] px-2 text-zinc-400 font-bold font-mono">Or Use Another Account</span>
                </div>
              </div>

              {/* Form to log in with custom Google Account */}
              <div className="bg-white p-3 rounded-xl border border-zinc-200/90 space-y-2">
                <input
                  type="email"
                  required
                  placeholder="name@gmail.com or business email"
                  value={customGoogleEmail}
                  onChange={(e) => setCustomGoogleEmail(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 outline-none focus:border-blue-500 placeholder-zinc-400 font-mono"
                />
                <input
                  type="text"
                  placeholder="Business Representative Name"
                  value={customGoogleName}
                  onChange={(e) => setCustomGoogleName(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 outline-none focus:border-blue-500 placeholder-zinc-400 font-sans"
                />
                <button
                  type="button"
                  disabled={googleDirectLoading || !customGoogleEmail}
                  onClick={() => handleConfirmGoogleAuth(customGoogleEmail, customGoogleName)}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 animate-pulse"
                >
                  {googleDirectLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  ) : (
                    <span>Sign In Securely</span>
                  )}
                </button>
              </div>
            </div>

            {/* Google boilerplate privacy legal statements */}
            <p className="text-[9px] leading-relaxed text-zinc-400 font-sans">
              To proceed securely, Google will share your workspace profile name and verified email. Check NetCloud's <span className="hover:underline font-bold text-blue-600 cursor-pointer">Security Protocol Policy</span> and <span className="hover:underline font-bold text-zinc-900 cursor-pointer">Commercial Terms of Service</span> for multi-user safety parameters.
            </p>
          </div>
        </div>
      )}

      {/* Big Premium Footer */}
      <footer className="mt-auto bg-[#070709]/80 border-t border-white/5 text-zinc-400 select-none select-text">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            
            {/* Column 1: Brand Wordmark & Meta */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2.5">
                <img
                  src={netcloudLogo}
                  alt="NetCloud logo"
                  className="w-7 h-7 object-contain"
                  referrerPolicy="no-referrer"
                />
                <span className="text-lg font-bold tracking-tight text-white font-sans">
                  Net<span className="text-[#225588]">Cloud</span>
                </span>
              </div>
              <p className="text-xs text-zinc-500 leading-relaxed font-sans font-medium">
                Next-generation secure commercial dashboard for predictive operational finance, intelligent AI incubation, and automated digital ledger accounting.
              </p>
              <div className="pt-2 flex items-center space-x-2 text-[10px] text-zinc-500 font-mono select-none">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>SECURE SSL WORKSPACE ACTIVE</span>
              </div>
            </div>

            {/* Column 2: Solutions Navigation */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#225588] font-mono">
                System Capabilities
              </h4>
              <ul className="space-y-2 text-xs font-sans">
                <li>
                  <button 
                    onClick={() => setActiveView('dashboard')} 
                    className="hover:text-white transition-colors cursor-pointer text-left block"
                  >
                    Enterprise Dashboard
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => setActiveView('transactions')} 
                    className="hover:text-white transition-colors cursor-pointer text-left block"
                  >
                    Ledger Audit Journal
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => setActiveView('validate-idea')} 
                    className="hover:text-white transition-colors cursor-pointer text-left block"
                  >
                    Startup Incubator
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => setActiveView('goals')} 
                    className="hover:text-white transition-colors cursor-pointer text-left block"
                  >
                    Business Metrics & Goals
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Analytical Framework */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#225588] font-mono">
                Predictive Analytics
              </h4>
              <ul className="space-y-2 text-xs font-sans">
                <li>
                  <button 
                    onClick={() => setActiveView('predictions')} 
                    className="hover:text-white transition-colors cursor-pointer text-left block"
                  >
                    AI Profit Forecast Engine
                  </button>
                </li>
                <li>
                  <button 
                    onClick={() => setActiveView('reports')} 
                    className="hover:text-white transition-colors cursor-pointer text-left block"
                  >
                    Comprehensive Reports
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveView('support')}
                    className="hover:text-white transition-colors cursor-pointer text-left block"
                  >
                    Help Desk & Bug Center
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Secure Help Desk & Contact */}
            <div className="space-y-3">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-[#225588] font-mono">
                Secure Support Center
              </h4>
              <p className="text-xs text-zinc-500 leading-relaxed font-sans font-medium">
                Need customized corporate parameters or found a system error? Lodge a secure ticket with our site SRE.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setActiveView('support')}
                  className="px-4 py-2 bg-zinc-900 hover:bg-zinc-805 border border-white/5 hover:border-white/10 text-white rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <LifeBuoy className="w-3.5 h-3.5 text-[#225588] animate-spin-slow" />
                  <span>Interactive Support Desk</span>
                </button>
              </div>
            </div>

          </div>

          {/* Bottom Divider Rail */}
          <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between text-[11px] text-zinc-500 font-mono gap-4 select-none">
            <div>
              <p>© 2026 NetCloud System Inc. All rights reserved.</p>
              <p className="text-[10px] text-zinc-650 mt-0.5">Engineered securely on Node + React environment with SSL.</p>
            </div>
            
            <div className="flex flex-wrap gap-4 items-center justify-center">
              <div className="flex items-center space-x-1">
                <span>Contact SRE:</span>
                <a 
                  href="mailto:allanmarimo455@gmail.com" 
                  className="text-[#225588] hover:text-[#5f95cc] font-bold transition-colors"
                >
                  allanmarimo455@gmail.com
                </a>
              </div>
              <span className="hidden md:inline text-zinc-700">|</span>
              <div className="flex items-center space-x-1">
                <span>System status:</span>
                <span className="text-emerald-400 font-bold uppercase">100% Uptime Operational</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
