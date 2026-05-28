/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Share2, 
  Calendar, 
  Calculator, 
  ChevronRight, 
  TrendingUp, 
  BadgeCheck, 
  DollarSign,
  Briefcase
} from 'lucide-react';
import { Transaction } from '../types';

interface ReportsViewProps {
  transactions: Transaction[];
  businessName: string;
}

type DateRangeType = 'today' | 'week' | 'month' | 'quarter' | 'all';

export default function ReportsView({ transactions, businessName }: ReportsViewProps) {
  const [dateRange, setDateRange] = useState<DateRangeType>('month');
  const [activeSubTab, setActiveSubTab] = useState<'pnl' | 'balance' | 'tax'>('pnl');

  const now = new Date();
  
  // Filter transactions by range
  const filteredTxs = transactions.filter(t => {
    const tDate = new Date(t.transactionDate);
    if (isNaN(tDate.getTime())) return false;

    if (dateRange === 'all') return true;

    const diffTime = now.getTime() - tDate.getTime();
    const diffDays = diffTime / (1000 * 3600 * 24);

    if (dateRange === 'today') {
      return t.transactionDate === now.toISOString().split('T')[0];
    }
    if (dateRange === 'week') {
      return diffDays <= 7;
    }
    if (dateRange === 'month') {
      return diffDays <= 30;
    }
    if (dateRange === 'quarter') {
      return diffDays <= 90;
    }
    return true;
  });

  // Calculate Aggregates
  let totalIncome = 0;
  let totalExpense = 0;
  const categoryBreakdown: { [key: string]: number } = {};

  filteredTxs.forEach(t => {
    const amt = t.amount;
    if (t.type === 'income') {
      totalIncome += amt;
    } else {
      totalExpense += amt;
    }
    categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + amt;
  });

  const netProfit = totalIncome - totalExpense;

  // Simple balance sheet definitions
  // Mock assets (Cash in ZimBank, Stock spares, Equipment test jig)
  const cashAsset = Math.max(2500, 2000 + netProfit);
  const stockAsset = 1200;
  const equipAsset = 1500;
  const totalAssets = cashAsset + stockAsset + equipAsset;

  const accountsPayable = 350; // Micro spares debt
  const taxLiabilities = Math.max(120, totalIncome * 0.05); // 5% flat estimated
  const totalLiabilities = accountsPayable + taxLiabilities;

  const ownersEquity = totalAssets - totalLiabilities;

  // CSV Exporter
  const downloadCSV = (title: string, dataHeaders: string[], dataRows: string[][]) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "NetCloud Smart Financial Exporter\n";
    csvContent += `Business Name: ${businessName}\n`;
    csvContent += `Report Title: ${title}\n`;
    csvContent += `Generated On: ${new Date().toISOString().split('T')[0]} - Range: ${dateRange.toUpperCase()}\n\n`;
    
    csvContent += dataHeaders.map(h => `"${h}"`).join(",") + "\n";
    dataRows.forEach(row => {
      csvContent += row.map(cell => `"${cell}"`).join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${title.replace(/\s+/g, "_")}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPnL = () => {
    const headers = ["Category/Line Item", "Type", "Amount (USD)"];
    
    const rows = [
      ["Product Sales (Income)", "Income", totalIncome.toFixed(2)],
      ["Total Gross Revenues", "Revenues", totalIncome.toFixed(2)],
      ["Expenses Booked", "Overheads", totalExpense.toFixed(2)],
      ["Rent Override", "Expense", (categoryBreakdown["Rent"] || 0).toFixed(2)],
      ["Stock & Spares", "Expense", (categoryBreakdown["Stock/Inventory"] || 0).toFixed(2)],
      ["Wages & Salaries", "Expense", (categoryBreakdown["Salaries"] || 0).toFixed(2)],
      ["Transport Utilities", "Expense", (categoryBreakdown["Transport"] || 0).toFixed(2)],
      ["Other / Uncategorized", "Expense", (categoryBreakdown["Other"] || 0).toFixed(2)],
      ["Net Trading Surplus", "Profit", netProfit.toFixed(2)]
    ];

    downloadCSV("Profit and Loss Statement", headers, rows);
  };

  const handleExportBalance = () => {
    const headers = ["Class", "Type", "Valuation (USD)"];
    const rows = [
      ["Cash and bank equivalence", "Current Assets", cashAsset.toFixed(2)],
      ["Spares parts materials on-hand", "Inventory Assets", stockAsset.toFixed(2)],
      ["Testing tools and laptops", "Hard Assets", equipAsset.toFixed(2)],
      ["Total Capital Assets", "Combined Assets", totalAssets.toFixed(2)],
      ["Accounts spares debt payable", "Liabilities", accountsPayable.toFixed(2)],
      ["Estimated deferred tax provision", "Liabilities", taxLiabilities.toFixed(2)],
      ["Total Financial Obligations", "Combined Liabilities", totalLiabilities.toFixed(2)],
      ["Net Owner equity surplus", "Capital Equity", ownersEquity.toFixed(2)]
    ];
    downloadCSV("Balance Sheet Snapshot", headers, rows);
  };

  return (
    <div className="space-y-6">
      
      {/* Banner Range Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-white text-[#1E354A] p-4 rounded-2xl shadow-sm border border-[#2B5B84]/15 space-y-3 sm:space-y-0">
        <div className="flex items-center space-x-2.5">
          <Calendar className="w-5 h-5 text-[#225588]" />
          <div>
            <span className="text-xs uppercase tracking-wider text-slate-500 font-bold">Reporting Interval</span>
            <div className="flex space-x-1 mt-1">
              {(['today', 'week', 'month', 'quarter', 'all'] as DateRangeType[]).map((range) => (
                <button
                  key={range}
                  onClick={() => setDateRange(range)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded ${
                    dateRange === range 
                      ? 'bg-[#225588] text-white' 
                      : 'hover:bg-slate-100 text-[#1E354A]'
                  }`}
                >
                  {range.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>

        <span className="text-xs font-semibold font-mono bg-[#E6ECF2] text-[#225588] rounded-xl px-3 py-1.5 border border-[#2B5B84]/15">
          {filteredTxs.length} records processed
        </span>
      </div>

      {/* Sheet selector Tabs */}
      <div className="flex space-x-1 border-b border-stone-200">
        <button
          onClick={() => setActiveSubTab('pnl')}
          className={`pb-2.5 px-4 font-bold text-sm border-b-2 transition-colors ${
            activeSubTab === 'pnl' 
              ? 'border-[#225588] text-[#225588]' 
              : 'border-transparent text-stone-500 hover:text-[#1E354A]'
          }`}
        >
          Profit & Loss Statement
        </button>
        <button
          onClick={() => setActiveSubTab('balance')}
          className={`pb-2.5 px-4 font-bold text-sm border-b-2 transition-colors ${
            activeSubTab === 'balance' 
              ? 'border-[#225588] text-[#225588]' 
              : 'border-transparent text-stone-500 hover:text-[#1E354A]'
          }`}
        >
          Simple Balance Sheet
        </button>
        <button
          onClick={() => setActiveSubTab('tax')}
          className={`pb-2.5 px-4 font-bold text-sm border-b-2 transition-colors ${
            activeSubTab === 'tax' 
              ? 'border-[#225588] text-[#225588]' 
              : 'border-transparent text-stone-500 hover:text-[#1E354A]'
          }`}
        >
          Tax Estimation
        </button>
      </div>

      {/* Main tab panel layout */}
      <div className="rounded-2xl p-6 shadow bg-[#E6ECF2] border border-[#2B5B84]/15">
        
        {activeSubTab === 'pnl' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-lg text-[#1E354A]">Profit & Loss Statement</h4>
                <p className="text-xs text-stone-500">Statement of Revenue & Operating Overheads</p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleExportPnL}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-white text-[#225588] border border-[#225588]/30 rounded-lg text-xs font-semibold hover:bg-[#E6ECF2]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Excel (CSV)</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="hidden sm:flex items-center space-x-1 px-3 py-1.5 bg-[#225588] text-white rounded-lg text-xs font-semibold hover:brightness-110"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Print PDF</span>
                </button>
              </div>
            </div>

            {/* Document body design */}
            <div className="bg-white rounded-xl p-5 border border-stone-200/80 shadow-inner font-sans text-stone-800">
              <div className="text-center border-b pb-4 mb-4">
                <h3 className="text-base font-bold text-[#1E354A] uppercase tracking-wider">{businessName}</h3>
                <span className="text-[11px] text-stone-500 block">Registered Single-Owner Business (Cash Basis Accounting)</span>
                <span className="text-[10px] text-stone-400 block mt-1">Interval: {dateRange.toUpperCase()} | Generated 2026-05-26</span>
              </div>

              {/* INCOME SECTION */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-[#225588] uppercase block tracking-wider">REVENUE LINES</span>
                <div className="flex justify-between text-sm py-1 border-b border-dashed border-stone-100 pl-2">
                  <span>Product Sales Revenue</span>
                  <span className="font-mono text-emerald-700 font-semibold">${totalIncome.toFixed(2)}</span>
                </div>
                <div className="flex justify-between hover:bg-stone-50 text-sm font-bold pt-2 border-t text-[#1E354A]">
                  <span>TOTAL GROSS REVENUES</span>
                  <span className="font-mono">${totalIncome.toFixed(2)}</span>
                </div>
              </div>

              {/* OVERHEADS SECTION */}
              <div className="space-y-2 mt-6">
                <span className="text-xs font-bold text-[#225588] uppercase block tracking-wider">OPERATIONAL EXPENSES</span>
                {Object.keys(categoryBreakdown).map((catName) => {
                  // Only display expenses categories
                  if (['Sales', 'Services', 'Refunds'].includes(catName)) return null;
                  return (
                    <div key={catName} className="flex justify-between text-sm py-1 border-b border-dashed border-stone-100 pl-2 text-stone-600">
                      <span>{catName} overhead</span>
                      <span className="font-mono text-red-600">${categoryBreakdown[catName].toFixed(2)}</span>
                    </div>
                  );
                })}
                <div className="flex justify-between hover:bg-stone-50 text-sm font-bold pt-2 border-t text-[#1E354A]">
                  <span>TOTAL ACCUMULATED OUTGOINGS</span>
                  <span className="font-mono text-red-600">-${totalExpense.toFixed(2)}</span>
                </div>
              </div>

              {/* SURPLUS/DEFICIT */}
              <div className="mt-8 pt-4 border-t-2 border-double border-stone-300 flex justify-between items-center bg-[#E6ECF2]/30 p-2.5 rounded-lg">
                <div>
                  <span className="text-xs font-bold text-[#1E354A]">NET OPERATING SURPLUS</span>
                  <p className="text-[10px] text-stone-400 italic">Pre-tax retainable profit allocation</p>
                </div>
                <span className={`text-lg font-mono font-black ${netProfit >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {netProfit >= 0 ? '+' : ''}${netProfit.toFixed(2)}
                </span>
              </div>

            </div>
          </div>
        )}

        {activeSubTab === 'balance' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-lg text-[#1E354A]">Simplified Balance Sheet</h4>
                <p className="text-xs text-stone-500">Asset reserves vs structural liabilities</p>
              </div>
              <button
                onClick={handleExportBalance}
                className="flex items-center space-x-1 px-3 py-1.5 bg-white text-[#225588] border border-[#225588]/30 rounded-lg text-xs font-semibold hover:bg-[#E6ECF2]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export sheet</span>
              </button>
            </div>

            <div className="bg-white rounded-xl p-5 border border-stone-200/80 shadow-inner font-sans text-stone-800">
              <div className="text-center border-b pb-4 mb-4">
                <h3 className="text-base font-bold text-[#1E354A] uppercase tracking-wider">{businessName}</h3>
                <span className="text-[10px] text-stone-400 block tracking-tight">Active ledger balance snapshot on cash equivalent assets</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* ASSETS */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-[#225588] uppercase block tracking-wider">BUSINESS ASSETS</span>
                  <div className="border border-stone-100 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between text-xs pb-1 border-b">
                      <span>Cash reserves (on hand/bank)</span>
                      <span className="font-mono font-semibold">${cashAsset.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs pb-1 border-b">
                      <span>Spare components / inventory value</span>
                      <span className="font-mono font-semibold">${stockAsset.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>Testing equipment (soldering/rigs)</span>
                      <span className="font-mono font-semibold">${equipAsset.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between font-bold text-xs bg-slate-50 p-2.5 rounded text-[#1E354A]">
                    <span>TOTAL ASSETS</span>
                    <span className="font-mono">${totalAssets.toFixed(2)}</span>
                  </div>
                </div>

                {/* LIABILITIES & CAPITAL */}
                <div className="space-y-3">
                  <span className="text-xs font-bold text-amber-700 uppercase block tracking-wider">LIABILITIES & EQUITY</span>
                  <div className="border border-stone-100 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between text-xs pb-1 border-b">
                      <span>Immediate accounts spares debt</span>
                      <span className="font-mono font-semibold text-red-600">${accountsPayable.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs pb-1 border-b">
                      <span>Income tax provisions</span>
                      <span className="font-mono font-semibold text-red-600">${taxLiabilities.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>Owner capital/retained equity</span>
                      <span className="font-mono font-semibold text-emerald-700">${ownersEquity.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between font-bold text-xs bg-slate-50 p-2.5 rounded text-[#1E354A]">
                    <span>TOTAL LIABILITIES & EQUITY</span>
                    <span className="font-mono">${totalAssets.toFixed(2)}</span>
                  </div>
                </div>

              </div>

              <div className="mt-6 border-t pt-4 text-[10px] text-stone-400 italic text-center">
                *Asset balance represents aggregated estimate under high-confidence baseline. Note equity reflects current retainable reserves.
              </div>
            </div>
          </div>
        )}

        {activeSubTab === 'tax' && (
          <div className="space-y-6">
            <div>
              <h4 className="font-bold text-lg text-[#1E354A]">Income Tax & Duty Calculator</h4>
              <p className="text-xs text-stone-500">Estimations matching 5% flat bracket and standard deductible outgoings</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              <div className="bg-white rounded-xl p-4 border border-stone-150 text-center">
                <Calculator className="w-6 h-6 mx-auto text-[#225588] mb-2" />
                <span className="text-xs font-bold text-stone-500 block">Provisional Net Revenue</span>
                <span className="text-xl font-mono font-black text-[#1E354A] block mt-1">${totalIncome.toFixed(2)}</span>
              </div>

              <div className="bg-white rounded-xl p-4 border border-stone-150 text-center">
                <TrendingUp className="w-6 h-6 mx-auto text-emerald-600 mb-2" />
                <span className="text-xs font-bold text-stone-500 block">Deductible Expenses</span>
                <span className="text-xl font-mono font-black text-emerald-700 block mt-1">${totalExpense.toFixed(2)}</span>
              </div>

              <div className="bg-white rounded-xl p-4 border border-stone-150 text-center">
                <BadgeCheck className="w-6 h-6 mx-auto text-amber-500 mb-2" />
                <span className="text-xs font-bold text-stone-500 block">Estimate Tax Owed (5%)</span>
                <span className="text-xl font-mono font-black text-red-600 block mt-1">${taxLiabilities.toFixed(2)}</span>
              </div>

            </div>

            <div className="bg-white rounded-xl p-4 border border-[#2B5B84]/15 space-y-2 text-xs text-[#1E354A]">
              <span className="font-bold block text-sm">ZIMRA Provisional Tax Advice (Informative context):</span>
              <p className="text-[#1E354A]/80 leading-relaxed font-sans">
                Operating under a simplified cash ledger bracket, sole proprietorship entries enjoy full deductibility of spares purchase receipts (<strong className="text-[#225588]">Stock/Inventory</strong>) and workspace rent components, meaning only net surplus revenue is subject to taxation estimation.
              </p>
              <div className="bg-[#E6ECF2]/50 p-3 rounded-lg border border-stone-200 mt-2 font-mono text-[10px]">
                Formula used: (Gross Income * 0.05) fallback provisional. Consult and file directly with your district agent using standard NetCloud CSV export tables.
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
