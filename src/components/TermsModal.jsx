import React from 'react';
import { X } from 'lucide-react';

export default function TermsModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Terms & Conditions</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-3 text-sm leading-relaxed text-slate-600">
          <p><strong>1. Worker Verification:</strong> All workers remain pending until reviewed and approved by the QuickFix Admin team.</p>
          <p><strong>2. Direct Contact:</strong> Users may contact approved workers directly via Call, WhatsApp, or SMS using the displayed mobile number.</p>
          <p><strong>3. Pricing & Safety:</strong> Confirm estimated repair charges before starting work and verify identity upon arrival.</p>
        </div>
        <button
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          I Understand
        </button>
      </div>
    </div>
  );
}
