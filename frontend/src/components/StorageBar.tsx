import React from 'react';
import { HardDrive, Wifi, WifiOff } from 'lucide-react';
import type { StorageStats } from '../types';

interface StorageBarProps {
  stats: StorageStats | null;
}

export function StorageBar({ stats }: StorageBarProps) {
  if (!stats) {
    return (
      <div className="rounded-xl bg-white/5 p-3 animate-pulse">
        <div className="h-2 bg-white/10 rounded-full mb-2" />
        <div className="h-3 bg-white/10 rounded w-2/3" />
      </div>
    );
  }

  const hasDiskStats = stats.diskTotal !== null && stats.diskTotal > 0;
  const userPct = stats.userPercent;
  const diskPct = stats.diskPercent ?? 0;

  const barColor =
    userPct > 90 ? 'bg-red-500' :
    userPct > 75 ? 'bg-orange-500' :
    'bg-gradient-to-r from-brand-500 to-purple-500';

  return (
    <div className="rounded-xl bg-white/5 border border-white/5 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-white/60 text-xs">
          <HardDrive className="w-3 h-3" />
          <span className="font-medium">My Drive</span>
        </div>
        <span className="text-xs text-white/40">{userPct}% used</span>
      </div>
      {/* Progress bar */}
      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${userPct}%` }}
        />
      </div>

      {/* Labels */}
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/50">
          {stats.userUsedFormatted} used
        </span>
        <span className="text-white/30">
          {stats.userRemainingFormatted} free
        </span>
      </div>

      <div className="text-xs text-white/25 text-center">
        Total: {stats.userQuotaFormatted}
      </div>

      {hasDiskStats && (
        <div className="pt-1 border-t border-white/5">
          <div className="flex items-center justify-between text-xs text-white/35">
            <span className="inline-flex items-center gap-1">
              <Wifi className="w-3 h-3" />
              Host disk
            </span>
            <span>{diskPct}% used</span>
          </div>
          <div className="text-[11px] text-white/25 mt-1">
            {stats.diskUsedFormatted} / {stats.diskTotalFormatted}
          </div>
        </div>
      )}
      {!hasDiskStats && (
        <div className="pt-1 border-t border-white/5 flex justify-end">
          <WifiOff className="w-3 h-3 text-white/20" />
        </div>
      )}
    </div>
  );
}
