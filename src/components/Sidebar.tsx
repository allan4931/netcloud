/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  BarChart3, 
  Receipt, 
  FileText, 
  LineChart, 
  Lightbulb, 
  Target, 
  Menu, 
  X,
  LifeBuoy
} from 'lucide-react';

export type ViewType = 'dashboard' | 'transactions' | 'reports' | 'predictions' | 'validate-idea' | 'goals' | 'support';

interface SidebarProps {
  activeView: ViewType;
  onChangeView: (view: ViewType) => void;
  transactionsCount: number;
}

export default function Sidebar({ activeView, onChangeView, transactionsCount }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard' as ViewType, label: 'Dashboard', icon: BarChart3 },
    { id: 'transactions' as ViewType, label: 'Transactions', icon: Receipt, count: transactionsCount },
    { id: 'reports' as ViewType, label: 'Financial Reports', icon: FileText },
    { id: 'predictions' as ViewType, label: 'AI Profit Predict', icon: LineChart },
    { id: 'validate-idea' as ViewType, label: 'Startup Incubator', icon: Lightbulb },
    { id: 'goals' as ViewType, label: 'Personal Goals', icon: Target },
    { id: 'support' as ViewType, label: 'Support & Bug Desk', icon: LifeBuoy },
  ];

  return (
    <nav className="bg-black/15 border-r border-white/5 w-full lg:w-64 p-4 lg:min-h-screen text-white/95">
      <div className="flex flex-col space-y-2 lg:sticky lg:top-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-white/30 px-3 hidden lg:block">
          Main Navigation
        </span>
        
        {/* Navigation list */}
        <div className="grid grid-cols-3 gap-1 md:flex md:flex-row md:space-x-1 lg:flex-col lg:space-x-0 lg:space-y-1.5 w-full">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-tab-${item.id}`}
                onClick={() => onChangeView(item.id)}
                className={`flex flex-col lg:flex-row items-center lg:space-x-3 px-3 py-2.5 rounded-xl border text-center lg:text-left transition-all duration-150 ${
                  isActive
                    ? 'bg-white/10 border-white/10 text-white shadow-md font-semibold'
                    : 'bg-transparent border-transparent hover:bg-white/5 hover:text-white text-white/60'
                }`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : 'text-white/50'}`} />
                <span className="text-xs sm:text-sm truncate mt-1 lg:mt-0">{item.label}</span>
                {item.count !== undefined && item.count > 0 && (
                  <span className="hidden lg:inline-block ml-auto text-[10px] font-mono font-semibold bg-white/15 text-white rounded-full px-2 py-0.5">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Brand note */}
        <div className="hidden lg:block pt-16 border-t border-white/5 text-[11px] text-white/40 space-y-1 px-3 select-none">
          <p>Logged in securely via SSL.</p>
          <p>Local state synced automatically.</p>
          <p>© 2026 NetCloud Inc.</p>
        </div>
      </div>
    </nav>
  );
}
