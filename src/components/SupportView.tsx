/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LifeBuoy, 
  Bug, 
  Mail, 
  Send, 
  CheckCircle, 
  MessageSquare, 
  Loader2, 
  AlertTriangle,
  History,
  Sparkles,
  ExternalLink
} from 'lucide-react';

interface SupportTicket {
  id: string;
  userId: string;
  email: string;
  type: 'bug' | 'feedback' | 'help';
  subject: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  createdAt: string;
}

interface SupportViewProps {
  userId: string;
  userEmail: string;
}

export default function SupportView({ userId, userEmail }: SupportViewProps) {
  // Form states
  const [email, setEmail] = useState(userEmail || 'allanmarimo455@gmail.com');
  const [type, setType] = useState<'bug' | 'feedback'>('bug');
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high'>('medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  
  // Async states
  const [submitting, setSubmitting] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [successResponse, setSuccessResponse] = useState<{
    message: string;
    automatedInsight: string;
  } | null>(null);
  const [errorText, setErrorText] = useState('');

  // Fetch ticket history
  const fetchTicketHistory = async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch(`/api/support?userId=${userId}`);
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch (e) {
      console.error('Failed to load support history', e);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchTicketHistory();
  }, [userId]);

  // Construct dynamic fallback mailto: URL for sending directly with user's email client
  const generateMailtoURL = () => {
    const defaultRecipient = 'allanmarimo455@gmail.com';
    const mailSubject = encodeURIComponent(`[NetCloud ${type === 'bug' ? 'BUG REPORT' : 'SUPPORT'}] ${subject}`);
    const mailBody = encodeURIComponent(
      `NetCloud Support Ticket Details\n` +
      `============================\n` +
      `Type: ${type.toUpperCase()}\n` +
      `Severity: ${severity.toUpperCase()}\n` +
      `Submitted By: ${email}\n` +
      `Date: ${new Date().toISOString()}\n\n` +
      `Description:\n` +
      `${description}\n\n` +
      `----------------------------\n` +
      `Secure Workspace Metadata Sync Active.`
    );
    return `mailto:${defaultRecipient}?subject=${mailSubject}&body=${mailBody}`;
  };

  const handleClear = () => {
    setSubject('');
    setDescription('');
    setSuccessResponse(null);
    setErrorText('');
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      setErrorText('Please provide both a subject and a description before submitting.');
      return;
    }

    setSubmitting(true);
    setErrorText('');
    setSuccessResponse(null);

    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          email,
          type,
          subject,
          description,
          severity
        })
      });

      if (res.ok) {
        const data = await res.json();
        setSuccessResponse({
          message: data.message,
          automatedInsight: data.automatedInsight
        });
        // Reload history
        fetchTicketHistory();
      } else {
        const data = await res.json();
        setErrorText(data.error || 'Server rejected support request submission.');
      }
    } catch (_) {
      setErrorText('Communications error. Could not reach support logging server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-white font-sans">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-zinc-950 to-zinc-900 border border-white/5 rounded-3xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2 text-blue-400">
            <LifeBuoy className="w-5 h-5 animate-spin-slow" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider">Premium Support Channel</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-white leading-tight">Help Desk & Bug Center</h2>
          <p className="text-zinc-400 text-xs">Direct integration to Lead Systems Architect (allanmarimo455@gmail.com)</p>
        </div>
        
        <a 
          href={generateMailtoURL()}
          className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-bold border border-white/10 flex items-center space-x-1.5 transition-all"
        >
          <Mail className="w-4 h-4 text-blue-400" />
          <span>Launch Direct Email</span>
          <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Form Panel */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-zinc-900/40 border border-white/5 p-6 rounded-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
            
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 font-mono mb-4 flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-blue-500" />
              <span>Submit Support Report</span>
            </h3>

            {successResponse ? (
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="bg-emerald-950/30 border border-emerald-900/40 rounded-2xl p-5 text-zinc-200 text-xs space-y-2">
                  <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                    <CheckCircle className="w-5 h-5" />
                    <span>Communication Logs Active</span>
                  </div>
                  <p className="text-zinc-300 leading-relaxed font-sans">{successResponse.message}</p>
                </div>

                <div className="bg-zinc-950 border border-amber-500/20 rounded-2xl p-5 text-zinc-200 text-xs space-y-3 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-center space-x-2 text-amber-400 font-bold font-mono">
                    <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                    <span>Gemini Automated Diagnostic Advice:</span>
                  </div>
                  <p className="text-zinc-300 leading-relaxed font-sans italic">"{successResponse.automatedInsight}"</p>
                </div>

                <div className="flex items-center space-x-3 pt-2">
                  <a
                    href={generateMailtoURL()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all shadow-md shadow-blue-900/20"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Launch Native Gmail/Mail App</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold border border-white/5 cursor-pointer transition-colors"
                  >
                    Write New Support Submission
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmitTicket} className="space-y-4">
                
                {/* Contact Email Field */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono">Your Support Email ID</label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="allanmarimo455@gmail.com"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-950 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 font-mono placeholder-zinc-500 transition-colors"
                    />
                    <Mail className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
                  </div>
                </div>

                {/* Switcher Form Type */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setType('bug')}
                    className={`p-3 rounded-xl border flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                      type === 'bug'
                        ? 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                        : 'bg-zinc-950 border-white/10 text-zinc-400 hover:border-white/20'
                    }`}
                  >
                    <Bug className={`w-4 h-4 ${type === 'bug' ? 'text-rose-400' : 'text-zinc-500'}`} />
                    <span className="text-xs font-bold uppercase tracking-wide font-mono">Report A Bug</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setType('feedback')}
                    className={`p-3 rounded-xl border flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                      type === 'feedback'
                        ? 'bg-blue-950/20 border-blue-500/30 text-blue-300'
                        : 'bg-zinc-950 border-white/10 text-zinc-400 hover:border-white/20'
                    }`}
                  >
                    <MessageSquare className={`w-4 h-4 ${type === 'feedback' ? 'text-blue-400' : 'text-zinc-500'}`} />
                    <span className="text-xs font-bold uppercase tracking-wide font-mono">Inquiry / Ideas</span>
                  </button>
                </div>

                {/* Bug Severity (Only if Report Bug is active) */}
                {type === 'bug' && (
                  <div className="space-y-2 bg-zinc-950/50 p-3 rounded-xl border border-white/5 animate-in slide-in-from-top-1 duration-200">
                    <span className="block text-[9px] font-bold uppercase tracking-wider text-rose-400/80 font-mono">Bug Urgency / Severity Index</span>
                    <div className="grid grid-cols-3 gap-2">
                      {(['low', 'medium', 'high'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setSeverity(lvl)}
                          className={`py-1.5 px-2.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider font-mono cursor-pointer text-center transition-all ${
                            severity === lvl
                              ? lvl === 'low'
                                ? 'bg-zinc-800 border-zinc-600 text-white'
                                : lvl === 'medium'
                                ? 'bg-amber-950/30 border-amber-500/40 text-amber-300 font-black'
                                : 'bg-rose-950/40 border-rose-500/40 text-rose-400 font-extrabold animate-pulse'
                              : 'bg-zinc-950 border-white/5 text-zinc-500 hover:text-zinc-400 hover:border-white/10'
                          }`}
                        >
                          {lvl} {lvl === 'high' && '🔥'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Subject Field */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono">Subject / Feature Name</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={type === 'bug' ? 'E.g. Database load errors on Firefox' : 'E.g. Suggesting an automated billing chart export'}
                    className="w-full px-3 py-2 bg-zinc-950 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 placeholder-zinc-500 transition-colors"
                  />
                </div>

                {/* Description Field */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 font-mono">Detailed Description</label>
                  <textarea
                    rows={4}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide exact details so Allan can reproduce the bug or understand your business inquiry..."
                    className="w-full px-3 py-2.5 bg-zinc-950 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-blue-500 placeholder-zinc-500 transition-colors resize-none font-sans leading-relaxed"
                  />
                </div>

                {errorText && (
                  <div className="bg-rose-950/30 border border-rose-900/30 text-rose-300 rounded-xl p-3 text-xs leading-relaxed flex items-center space-x-2 font-semibold">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400" />
                    <span>{errorText}</span>
                  </div>
                )}

                {/* Actions Row */}
                <div className="flex items-center space-x-3 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-900/10 flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit Work Order Ticket</span>
                      </>
                    )}
                  </button>
                  
                  <a
                    href={generateMailtoURL()}
                    onClick={() => {
                      if (!subject.trim()) {
                        alert('Subject field was left empty, launching blank template with basic metadata instead.');
                      }
                    }}
                    className="py-2.5 px-4 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 rounded-xl text-xs font-bold border border-white/10 flex items-center space-x-1 px-3 transition-colors text-center justify-center"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Send via Mailto Draft</span>
                  </a>
                </div>

              </form>
            )}

          </div>
        </div>

        {/* Right Audit History Panel */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-zinc-900/40 border border-white/5 p-5 rounded-2xl h-full flex flex-col">
            
            <div className="flex items-center justify-between pb-3.5 border-b border-white/5 mb-4">
              <h4 className="font-bold text-xs uppercase tracking-wider text-zinc-400 font-mono flex items-center space-x-2">
                <History className="w-4 h-4 text-zinc-500" />
                <span>Submitted Work Tickets ({tickets.length})</span>
              </h4>
              
              <button
                type="button"
                onClick={fetchTicketHistory}
                className="text-[10px] font-bold text-blue-400 hover:underline cursor-pointer uppercase font-mono"
              >
                Refresh
              </button>
            </div>

            {loadingHistory ? (
              <div className="flex-1 flex flex-col items-center justify-center py-10 space-y-2">
                <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
                <span className="text-[10px] font-mono text-zinc-500 uppercase font-bold">Querying server logs...</span>
              </div>
            ) : tickets.length > 0 ? (
              <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                {tickets.map((t) => (
                  <div key={t.id} className="bg-black/40 border border-white/5 rounded-xl p-3.5 space-y-2 hover:bg-black/60 transition-all">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold uppercase tracking-wider ${
                        t.type === 'bug' 
                          ? 'bg-rose-950/40 text-rose-400 border border-rose-900/40' 
                          : 'bg-blue-950/40 text-blue-400 border border-blue-900/40'
                      }`}>
                        {t.type}
                      </span>
                      <span className="text-[9px] font-mono text-zinc-500">
                        {new Date(t.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div>
                      <h5 className="font-sans font-bold text-xs text-white leading-tight">{t.subject}</h5>
                      <p className="text-zinc-400 text-[11px] leading-relaxed font-sans mt-1 line-clamp-2 hover:line-clamp-none transition-all">{t.description}</p>
                    </div>

                    <div className="flex items-center justify-between pt-1.5 border-t border-white/5 text-[9px] text-zinc-500 font-mono">
                      <span>Severity: <strong className={`font-bold ${t.severity === 'high' ? 'text-rose-400' : 'text-zinc-300'}`}>{t.severity.toUpperCase()}</strong></span>
                      <span className="text-blue-500 font-bold uppercase">Status: PENDING</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center italic text-zinc-600 font-sans border border-dashed border-white/5 rounded-xl">
                <span>No reports or requests logged. Use the form on the left to securely log a work ticket or launch your local mail manager.</span>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
