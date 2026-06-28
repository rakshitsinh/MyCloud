import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Cloud,
  HardDrive,
  Star,
  Trash2,
  Settings,
  LogOut,
  ChevronRight,
  Upload,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDrive } from '../context/DriveContext';
import { StorageBar } from './StorageBar';

const navItems = [
  { label: 'My Drive', icon: HardDrive, folderId: null },
];

interface SidebarProps {
  onUploadClick: () => void;
}

export function Sidebar({ onUploadClick }: SidebarProps) {
  const { user, logout } = useAuth();
  const { navigateTo, currentFolderId, storageStats } = useDrive();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-surface-100 border-r border-white/5 shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-white/5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-glow">
          <Cloud className="w-4 h-4 text-white" />
        </div>
        <span className="text-white font-bold text-lg tracking-tight">MyCloud</span>
      </div>

      {/* Upload Button */}
      <div className="px-4 pt-4">
        <button
          id="sidebar-upload-btn"
          onClick={onUploadClick}
          className="btn-primary w-full justify-center gap-2"
        >
          <Upload className="w-4 h-4" />
          Upload Files
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentFolderId === item.folderId;
          return (
            <button
              key={item.label}
              id={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => navigateTo(item.folderId)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                transition-all duration-150
                ${isActive
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
                }
              `}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {item.label}
              {isActive && <ChevronRight className="w-3 h-3 ml-auto opacity-60" />}
            </button>
          );
        })}

        <div className="pt-2 border-t border-white/5 mt-2">
          <p className="px-3 py-1.5 text-xs font-semibold text-white/30 uppercase tracking-wider">
            Storage
          </p>
        </div>
      </nav>

      {/* Storage Bar */}
      <div className="px-4 pb-3">
        <StorageBar stats={storageStats} />
      </div>

      {/* User Panel */}
      <div className="border-t border-white/5 p-3">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
            {user?.username?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.username}</p>
            <p className="text-xs text-white/40 truncate">{user?.email}</p>
          </div>
          <button
            id="logout-btn"
            onClick={handleLogout}
            title="Logout"
            className="btn-icon shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
