import React from 'react';
import { Outlet } from 'react-router-dom';
import { Cloud } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-surface bg-mesh flex items-center justify-center p-4">
      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-glow">
            <Cloud className="w-5 h-5 text-white" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">MyCloud</span>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8 shadow-glass">
          <Outlet />
        </div>

        <p className="text-center text-white/20 text-xs mt-6">
          Your personal cloud drive · Private & Secure
        </p>
      </div>
    </div>
  );
}
