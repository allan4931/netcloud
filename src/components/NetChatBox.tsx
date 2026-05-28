/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Sparkles, 
  Loader2, 
  User as UserIcon, 
  Cloud,
  HelpCircle,
  TrendingUp
} from 'lucide-react';

interface NetChatBoxProps {
  userId: string;
}

interface Message {
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

export default function NetChatBox({ userId }: NetChatBoxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'ai',
      text: 'Hello! I am NetChat-AI, your corporate accounting copilot. Ask me anything about your transaction books, sales patterns, or how to reach your laptop savings goal.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [msgCount, setMsgCount] = useState(2); // Mock count towards the free 50 limits

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading || msgCount >= 50) return;

    const userMsg: Message = {
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setMessageText('');
    setLoading(true);
    setMsgCount(c => c + 1);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          messages: [...messages, userMsg],
          financialSummary: {}
        })
      });

      if (res.ok) {
        const data = await res.json();
        const aiMsg: Message = {
          sender: 'ai',
          text: data.text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiMsg]);
      }
    } catch (e) {
      console.error(e);
      // Fallback
      setMessages(prev => [...prev, {
        sender: 'ai',
        text: 'Forgive me, my server channel fluctuated. Let’s review your ledger categories again.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = [
    "What is my top expense category?",
    "Show my best revenues line sales item",
    "How do I optimize utility bills?",
    "Give me quick advice to scale solar repair margins"
  ];

  return (
    <>
      {/* Tiny launcher overlay floating trigger */}
      {!isOpen && (
        <button
          id="netchat-floating-trigger"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 p-4 rounded-full text-white shadow-2xl hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer animate-bounce z-50 group flex items-center space-x-1"
          style={{ background: 'linear-gradient(135deg, #225588, #2B5B84)' }}
        >
          <MessageSquare className="w-6 h-6 text-white" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-xs font-bold font-sans">
            NetChat
          </span>
        </button>
      )}

      {/* Floating Dialog box */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-[360px] sm:w-[400px] h-[520px] bg-white rounded-2xl border border-[#2B5B84]/20 shadow-2xl flex flex-col overflow-hidden z-50 animate-in fade-in slide-in-from-bottom-5 duration-200">
          
          {/* Header block with company blue */}
          <div className="text-white p-4 h-16 flex items-center justify-between shadow-sm select-none" style={{ background: 'linear-gradient(180deg, #1E354A, #233A50)' }}>
            <div className="flex items-center space-x-2">
              <div className="p-1.5 bg-white/10 rounded-lg">
                <Cloud className="w-5 h-5 text-white animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <div>
                <span className="font-bold text-sm tracking-tight block">NetChat AI Copilot</span>
                <span className="text-[10px] text-white/60 font-mono">Limits used: {msgCount}/50 messages free plan</span>
              </div>
            </div>
            
            <button
              id="netchat-close-btn"
              onClick={() => setIsOpen(false)}
              className="p-1 hover:bg-white/15 text-white/80 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrolling Dialogue Stream */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-stone-50 select-text">
            {messages.map((m, idx) => {
              const isAi = m.sender === 'ai';
              return (
                <div key={idx} className={`flex space-x-2.5 max-w-[85%] ${isAi ? 'mr-auto' : 'ml-auto flex-row-reverse space-x-reverse'}`}>
                  <div className={`w-7 h-7 flex-shrink-0 rounded-full flex items-center justify-center border font-mono text-[10px] ${
                    isAi ? 'bg-gradient-to-tr from-[#225588] to-[#2B5B84] text-white' : 'bg-[#E6ECF2] text-[#1E354A]'
                  }`}>
                    {isAi ? <Sparkles className="w-3.5 h-3.5" /> : <UserIcon className="w-3.5 h-3.5" />}
                  </div>

                  <div className={`p-3 rounded-2xl shadow-sm text-xs leading-relaxed space-y-1 ${
                    isAi ? 'bg-white text-stone-800 rounded-tl-none border' : 'bg-[#225588] text-white rounded-tr-none'
                  }`}>
                    <p className="font-sans whitespace-pre-line">{m.text}</p>
                    <span className="text-[9px] block text-right text-stone-400 font-mono pl-6 mt-1">{m.time}</span>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center space-x-2 mr-auto max-w-[80%] pl-2.5">
                <Loader2 className="w-4 h-4 text-[#225588] animate-spin" />
                <span className="text-[10px] text-stone-400 italic font-medium">NetChat is reviewing your ledger ratios...</span>
              </div>
            )}
          </div>

          {/* Prompt Recommendations */}
          <div className="p-2 border-t border-stone-100 bg-white space-y-1 block">
            <span className="text-[9px] uppercase tracking-wider font-semibold text-stone-400 px-2 block">Quick analytical prompts:</span>
            <div className="flex overflow-x-auto pb-1.5 space-x-1.5 px-1.5 scrollbar-thin">
              {samplePrompts.map((p, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSendMessage(p)}
                  className="text-[10px] bg-stone-100 hover:bg-[#E6ECF2] text-[#1E354A] border border-stone-200/50 rounded-full px-2.5 py-1 whitespace-nowrap cursor-pointer hover:font-bold"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* User Input Block */}
          <div className="p-3 border-t border-stone-100 bg-stone-50">
            <div className="flex items-center bg-white rounded-xl shadow-inner border border-stone-200 p-1">
              <input
                id="netchat-text-input"
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(messageText)}
                placeholder="Ask NetChat e.g. 'what is my profit margin?'"
                className="flex-1 px-3 py-1.5 bg-transparent text-xs outline-none text-[#1E354A] font-sans placeholder-stone-400"
              />
              <button
                id="netchat-send-btn"
                onClick={() => handleSendMessage(messageText)}
                disabled={!messageText.trim() || loading}
                className="p-1.5 bg-[#225588] text-white hover:brightness-110 rounded-lg shadow-sm transition-all"
              >
                <Send className="w-3.5 h-3.5 text-white" />
              </button>
            </div>
          </div>

        </div>
      )}
    </>
  );
}
