/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Plus, 
  Mic, 
  Camera, 
  Sparkles, 
  Check, 
  Upload,
  Loader2
} from 'lucide-react';
import { TransactionCategory, TransactionType } from '../types';

interface TransactionEntryProps {
  userId: string;
  onAddTransaction: (tx: any) => void;
}

export default function TransactionEntry({ userId, onAddTransaction }: TransactionEntryProps) {
  // Manual States
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState<TransactionCategory>('Stock/Inventory');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Voice AI States
  const [voiceInput, setVoiceInput] = useState('');
  const [isVoiceParsing, setIsVoiceParsing] = useState(false);
  const [voiceExtracted, setVoiceExtracted] = useState<any | null>(null);

  // Receipt AI States
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [receiptExtracted, setReceiptExtracted] = useState<any | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categoriesList: TransactionCategory[] = [
    'Sales', 'Services', 'Refunds', 'Rent', 'Stock/Inventory', 
    'Salaries', 'Transport', 'Utilities', 'Marketing', 'Taxes', 'Other'
  ];

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      alert("Please enter a valid amount.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          amount: parseFloat(amount),
          type,
          category,
          description,
          transactionDate: date,
          source: 'manual'
        })
      });

      if (response.ok) {
        const added = await response.json();
        onAddTransaction(added);
        setAmount('');
        setDescription('');
        setSuccessMsg("Transaction logged into database successfully!");
        setTimeout(() => setSuccessMsg(''), 3000);
      } else {
        const err = await response.json();
        alert(err.error || "Error saving transaction");
      }
    } catch (e) {
      console.error(e);
      alert("Infrastructural network failure.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Speaks AI Extraction
  const handleVoiceParse = async () => {
    if (!voiceInput.trim()) return;
    setIsVoiceParsing(true);
    setVoiceExtracted(null);
    try {
      const res = await fetch('/api/transactions/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, text: voiceInput })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.transaction) {
          setVoiceExtracted(data.transaction);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsVoiceParsing(false);
    }
  };

  const applyVoiceTx = () => {
    if (!voiceExtracted) return;
    
    // Save to server
    fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        amount: voiceExtracted.amount,
        type: voiceExtracted.type,
        category: voiceExtracted.category,
        description: voiceExtracted.description,
        transactionDate: voiceExtracted.transactionDate,
        source: 'voice'
      })
    }).then(async (r) => {
      if (r.ok) {
        const added = await r.json();
        onAddTransaction(added);
        setVoiceExtracted(null);
        setVoiceInput('');
        setSuccessMsg("AI Voice transaction saved securely!");
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    });
  };

  // Photo Scan Receipt Conversion
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      setIsOcrProcessing(true);
      setReceiptExtracted(null);
      try {
        const res = await fetch('/api/transactions/receipt', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId, base64Image: base64String })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success && data.receipt) {
            setReceiptExtracted(data.receipt);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsOcrProcessing(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Simulated rapid testing templates for the user
  const voiceTemplates = [
    "I sold solar powerbank accessories for 45 dollars yesterday",
    "Spent 90 dollars on utility tokens from the utilities fund",
    "Paid the assistant 120 dollars salary support",
    "Taxi transport dispatch cost 15 dollars this afternoon"
  ];

  const applyReceiptTx = () => {
    if (!receiptExtracted) return;
    
    // Write entry
    fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        amount: receiptExtracted.amount,
        type: 'expense',
        category: receiptExtracted.category || 'Stock/Inventory',
        description: `Receipt from ${receiptExtracted.vendor || 'Supplier'}: ${receiptExtracted.items ? receiptExtracted.items.join(', ') : 'Inventory items'}`,
        transactionDate: receiptExtracted.transactionDate,
        source: 'photo'
      })
    }).then(async (r) => {
      if (r.ok) {
        const added = await r.json();
        onAddTransaction(added);
        setReceiptExtracted(null);
        setSuccessMsg("Receipt OCR transaction persisted!");
        setTimeout(() => setSuccessMsg(''), 3000);
      }
    });
  };

  return (
    <div className="space-y-6 text-white font-sans">
      {/* Toast Alert */}
      {successMsg && (
        <div className="bg-zinc-900 border border-white/10 text-white px-4 py-3.5 rounded-xl flex items-center space-x-2 animate-bounce shadow-lg">
          <Check className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-xs text-white">{successMsg}</span>
        </div>
      )}

      {/* Grid of entry types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Manual Input Container */}
        <div className="rounded-2xl p-6 shadow-sm bg-zinc-900/40 border border-white/5">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 flex items-center space-x-2">
            <Plus className="w-4 h-4 text-blue-500" />
            <span>Add Transaction manually</span>
          </h3>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1.5 font-mono">Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setType('income')}
                    className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                      type === 'income' 
                        ? 'bg-blue-600 text-white shadow' 
                        : 'bg-zinc-950/50 text-zinc-400 border border-white/10 hover:bg-zinc-950 hover:text-white'
                    }`}
                  >
                    Income
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('expense')}
                    className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                      type === 'expense' 
                        ? 'bg-blue-600 text-white shadow' 
                        : 'bg-zinc-950/50 text-zinc-400 border border-white/10 hover:bg-zinc-950 hover:text-white'
                    }`}
                  >
                    Expense
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1.5 font-mono">Amount (USD)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-zinc-500">$</span>
                  <input
                    id="tx-amount-input"
                    type="number"
                    step="any"
                    required
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full pl-7 pr-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-mono placeholder-zinc-600"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1.5 font-mono">Category</label>
              <select
                id="tx-category-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as TransactionCategory)}
                className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-sans cursor-pointer focus:ring-1 focus:ring-blue-500"
              >
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat} className="bg-zinc-950 text-white">{cat}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1.5 font-mono">Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-zinc-400 mb-1.5 font-mono">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Sales checkout with customer"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-sans placeholder-zinc-600"
                />
              </div>
            </div>

            <button
              id="tx-manual-save-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-white text-zinc-950 hover:bg-stone-200 text-xs font-bold rounded-xl shadow transition-all flex items-center justify-center space-x-2 active:scale-[0.99] duration-150 cursor-pointer text-center"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-950" />
                  <span>Logging record securely...</span>
                </>
              ) : (
                <span>Save Record</span>
              )}
            </button>
          </form>
        </div>

        {/* AI Voice Parsing Widget */}
        <div className="rounded-2xl p-6 shadow-sm bg-zinc-900/40 border border-white/5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-2 flex items-center space-x-2">
              <Mic className="w-4 h-4 text-blue-500" />
              <span>Voice Narration AI</span>
            </h3>
            <p className="text-xs text-zinc-400 mb-4 font-sans">
              Simulate speaking naturally. Type or pick a template spoken word statement. Gemini AI reads amounts, types and dates instantly!
            </p>

            <textarea
              id="tx-voice-input"
              value={voiceInput}
              onChange={(e) => setVoiceInput(e.target.value)}
              placeholder='e.g. "I sold 5 bags of solar adapters for 60 dollars today..."'
              rows={3}
              className="w-full px-3 py-2 bg-zinc-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 resize-none mb-3 placeholder-zinc-600"
            />

            {/* Spoken templates */}
            <div className="mb-4">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500 mb-1.5 font-mono">Tap quick sample narration:</span>
              <div className="flex flex-wrap gap-1.5">
                {voiceTemplates.map((t, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setVoiceInput(t)}
                    className="text-[10px] bg-zinc-950 hover:bg-zinc-900 border border-white/10 text-zinc-300 rounded-xl px-2.5 py-1 text-left line-clamp-1 max-w-[280px] cursor-pointer"
                  >
                    "{t}"
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            {voiceExtracted ? (
              <div className="bg-zinc-950 border border-white/10 rounded-xl p-3.5 mb-3 text-xs text-white space-y-2">
                <span className="font-bold text-emerald-400 flex items-center space-x-1 font-mono text-[10px] uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse text-blue-500" />
                  <span>AI Extracted Booking:</span>
                </span>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-zinc-300">
                  <p><strong>Type:</strong> <span className={voiceExtracted.type === 'expense' ? 'text-rose-400' : 'text-emerald-400'}>{voiceExtracted.type?.toUpperCase()}</span></p>
                  <p><strong>Amount:</strong> <span className="font-bold text-white">${voiceExtracted.amount}</span></p>
                  <p><strong>Category:</strong> {voiceExtracted.category}</p>
                  <p><strong>Date:</strong> {voiceExtracted.transactionDate}</p>
                </div>
                <p className="italic text-zinc-400 font-sans border-t pt-1.5 border-white/5">{voiceExtracted.description}</p>
                <div className="flex space-x-2 pt-1.5">
                  <button
                    type="button"
                    onClick={applyVoiceTx}
                    className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-[10px] text-center shadow cursor-pointer"
                  >
                    Confirm & Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceExtracted(null)}
                    className="px-2.5 py-1.5 border border-white/10 hover:bg-rose-950/20 rounded-lg text-[10px] text-rose-400 cursor-pointer"
                  >
                    Discard
                  </button>
                </div>
              </div>
            ) : null}

            <button
              id="tx-voice-parse-btn"
              type="button"
              disabled={isVoiceParsing || !voiceInput}
              onClick={handleVoiceParse}
              className="w-full py-2 bg-zinc-950 hover:bg-zinc-900/80 text-blue-400 border border-white/10 text-xs font-semibold rounded-xl shadow transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              {isVoiceParsing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-500" />
                  <span>Parsing dialogue with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                  <span>Analyze spoken prompt</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>

      {/* Picture OCR Scan widget */}
      <div className="rounded-2xl p-6 shadow-sm bg-zinc-900/40 border border-white/5">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-2 flex items-center space-x-2">
          <Camera className="w-4 h-4 text-blue-500" />
          <span>Receipt Scanner AI (Vision OCR)</span>
        </h3>
        <p className="text-xs text-zinc-400 mb-5 font-sans">
          Snap a photo of any receipt or invoice page. NetCloud parses totals, supplier names, and items securely using Gemini Vision.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          
          {/* File input slot */}
          <div className="border border-dashed border-white/10 hover:border-blue-500/50 rounded-xl p-6 text-center cursor-pointer bg-zinc-950/40 transition-colors flex flex-col items-center justify-center space-y-3 min-h-[140px]" onClick={() => fileInputRef.current?.click()}>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
            />
            <Upload className="w-6 h-6 text-zinc-400 animate-pulse" />
            <div className="text-xs text-zinc-300">
              <span className="font-bold text-blue-400">Drag & drop</span> or <span className="font-bold text-blue-400">click to upload receipt image</span>
              <p className="text-[9px] text-zinc-500 mt-1 font-mono">Accepts PNG, JPG (Max 5MB)</p>
            </div>
          </div>

          {/* Extracted block layout */}
          <div className="space-y-3">
            {isOcrProcessing ? (
              <div className="flex flex-col items-center justify-center py-8 text-zinc-400 space-y-2">
                <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                <span className="text-xs font-semibold">Extracting receipt details...</span>
              </div>
            ) : receiptExtracted ? (
              <div className="bg-zinc-950 border border-white/10 rounded-xl p-4 text-xs text-white">
                <span className="font-bold text-emerald-400 flex items-center space-x-1 mb-2.5 font-mono text-[10px] uppercase">
                  <Check className="w-3.5 h-3.5 text-emerald-400 bg-emerald-950/50 rounded-full p-0.5 border border-emerald-900" />
                  <span>OCR Extraction Success!</span>
                </span>
                
                <div className="space-y-1.5 font-mono text-[11px] border-b border-white/5 pb-2 mb-2 text-zinc-300">
                  <p><strong>Vendor:</strong> {receiptExtracted.vendor}</p>
                  <p><strong>Category Suggestion:</strong> <span className="text-blue-400 font-bold">{receiptExtracted.category}</span></p>
                  <p><strong>Detected Date:</strong> {receiptExtracted.transactionDate}</p>
                  <p><strong>Calculated Cost:</strong> <span className="text-rose-400 font-bold">${receiptExtracted.amount}</span></p>
                </div>

                <div className="space-y-1 mb-3">
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-zinc-400 block font-mono">Core Items Identified:</span>
                  <ul className="list-disc list-inside text-zinc-400 text-[10px] space-y-0.5">
                    {receiptExtracted.items && receiptExtracted.items.map((item: string, i: number) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                </div>

                <button
                  id="tx-apply-ocr-btn"
                  type="button"
                  onClick={applyReceiptTx}
                  className="w-full py-2 bg-white text-zinc-950 font-bold rounded-lg text-center shadow hover:bg-stone-200 text-xs cursor-pointer"
                >
                  Import expense automatically
                </button>
              </div>
            ) : (
              <div className="border border-white/5 bg-zinc-900/10 rounded-xl p-4 text-center">
                <span className="text-[11px] text-zinc-400 font-sans italic">
                  No scan initiated. Upload a receipt or trigger a manual card to audit the OCR engine instantly.
                </span>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
