import React from 'react';
import { HardDrive, Home } from 'lucide-react';
import { useDrive } from '../context/DriveContext';
import type { BreadcrumbItem } from '../types';

export function FolderBreadcrumb() {
  const { breadcrumb, navigateTo } = useDrive();

  return (
    <nav aria-label="Folder breadcrumb" className="flex items-center gap-1 text-sm min-w-0">
      {/* Root */}
      <button
        id="breadcrumb-root"
        onClick={() => navigateTo(null)}
        className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-all duration-150 shrink-0"
      >
        <HardDrive className="w-3.5 h-3.5" />
        <span className="font-medium">My Drive</span>
      </button>

      {breadcrumb.map((crumb: BreadcrumbItem, index) => (
        <React.Fragment key={crumb.id}>
          {/* Separator */}
          <span className="text-white/20 shrink-0">/</span>

          {/* Crumb */}
          {index === breadcrumb.length - 1 ? (
            // Last crumb — not clickable, shows current location
            <span className="px-2 py-1 font-medium text-white truncate max-w-[160px]">
              {crumb.name}
            </span>
          ) : (
            <button
              id={`breadcrumb-${crumb.id}`}
              onClick={() => navigateTo(crumb.id)}
              className="px-2 py-1 rounded-lg text-white/50 hover:text-white hover:bg-white/5 transition-all duration-150 truncate max-w-[120px]"
            >
              {crumb.name}
            </button>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}
