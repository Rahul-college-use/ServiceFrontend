import React from 'react';
import { Wrench, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { API_CONFIG } from '../services/api';

export default function Navbar({ user, onNavigate, onLogout, onOpenTerms }) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-xl font-bold text-slate-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow">
            <Wrench className="h-5 w-5" />
          </span>
          QuickFix
        </button>

        <nav className="flex items-center gap-3 text-sm font-medium">
          <span className="hidden items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            {API_CONFIG.USE_MOCK_API ? 'Mock API' : 'Live Backend'}
          </span>

          <button onClick={onOpenTerms} className="hidden text-slate-600 hover:text-slate-900 sm:inline">
            Terms
          </button>

          {!user ? (
            <button
              onClick={() => onNavigate('auth')}
              className="rounded-lg bg-blue-600 px-4 py-2 text-white shadow-sm transition hover:bg-blue-700"
            >
              Login / Sign Up
            </button>
          ) : (
            <>
              <button
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-slate-800 hover:bg-slate-200"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </button>
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
