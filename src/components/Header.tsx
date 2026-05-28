/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LogOut, Wallet, User as UserIcon, Lock, Moon, Sun } from 'lucide-react';
import { User } from '../types';
import netcloudLogo from '../assets/images/netcloud_logo_1779807267724.png';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
  onLoginClick: () => void;
}

export default function Header({ user, onLogout, onLoginClick }: HeaderProps) {
  return (
    <header className="bg-[#0D0D10]/95 backdrop-blur-md text-white w-full border-b border-white/5 select-none shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo - Premium Wordmark */}
        <div className="flex items-center space-x-3 select-none">
          <div className="relative group flex items-center justify-center">
            <img
              src={netcloudLogo}
              alt="NetCloud"
              referrerPolicy="no-referrer"
              className="w-8 h-8 object-contain transition-transform group-hover:scale-105 duration-300"
            />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-extrabold tracking-tight text-white font-sans">
                Net<span className="text-[#225588]">Cloud</span>
              </span>
              <span className="hidden sm:inline-block text-[9px] uppercase tracking-wider font-mono px-1.5 py-0.5 rounded bg-white/5 border border-white/5 text-white/50">
                PRO v2.4
              </span>
            </div>
            <span className="text-[10px] text-white/40 tracking-wide font-sans font-medium">grow your business better with AI</span>
          </div>
        </div>

        {/* User profile & interactive widgets */}
        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 text-[10px] text-white/50 bg-white/5 px-2.5 py-1 rounded-full border border-white/5">
            <Wallet className="w-3 h-3 text-blue-500" />
            <span>USD Sync Active</span>
          </div>

          {user ? (
            <div className="flex items-center space-x-3">
              <div className="flex flex-col text-right hidden sm:flex">
                <span className="text-xs font-semibold text-white">{user.businessName}</span>
                <span className="text-[9px] text-white/50 font-mono">{user.email}</span>
              </div>
              <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <UserIcon className="w-4 h-4 text-blue-500" />
              </div>
              <button
                id="header-logout-btn"
                onClick={onLogout}
                className="p-1.5 hover:bg-white/5 rounded-lg text-white/60 hover:text-red-400 transition-colors"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              id="header-login-btn"
              onClick={onLoginClick}
              className="flex items-center space-x-1.5 px-4 py-2 bg-white text-black hover:bg-stone-200 text-xs font-bold rounded-lg shadow-md transition-all duration-200"
            >
              <Lock className="w-3.5 h-3.5 text-blue-500" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
