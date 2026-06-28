import React, { useCallback } from 'react';
import {
  Folder, FileText, Image, Film, Music, Archive, Code, File,
  MoreVertical, Download, Pencil, Trash2, Move,
} from 'lucide-react';
import { useDrive } from '../context/DriveContext';
import { filesService } from '../services/files.service';
import { getFileCategory, categoryColors, timeAgo, truncate } from '../utils/format';
import type { DriveItem, FileItem, FolderItem } from '../types';

// ─── File Icon ────────────────────────────────────────────────────────────────
function FileIcon({ mimeType, className }: { mimeType: string; className?: string }) {
  const cat = getFileCategory(mimeType);
  const colorClass = categoryColors[cat];
  const cls = `w-6 h-6 ${className ?? ''}`;

  const Icon = {
    image: Image, video: Film, audio: Music, pdf: FileText,
    document: FileText, spreadsheet: FileText, presentation: FileText,
    archive: Archive, code: Code, other: File,
  }[cat] ?? File;

  return (
    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorClass}`}>
      <Icon className="w-5 h-5" />
    </div>
  );
}

// ─── FileCard ─────────────────────────────────────────────────────────────────
interface FileCardProps {
  item: DriveItem;
  viewMode: 'grid' | 'list';
  onRename: (item: DriveItem) => void;
  onDelete: (item: DriveItem) => void;
}

export function FileCard({ item, viewMode, onRename, onDelete }: FileCardProps) {
  const { navigateTo, selectedIds, toggleSelect } = useDrive();
  const isFolder = item.type === 'folder';
  const isSelected = selectedIds.has(item.item.id);

  const handleDoubleClick = useCallback(() => {
    if (isFolder) navigateTo(item.item.id);
  }, [isFolder, item.item.id, navigateTo]);

  const handleDownload = useCallback(() => {
    if (!isFolder) {
      filesService.downloadFile(item.item.id, (item.item as FileItem).name);
    }
  }, [isFolder, item]);

  if (viewMode === 'list') {
    return (
      <div
        id={`item-${item.item.id}`}
        className={`
          group flex items-center gap-4 px-4 py-3 rounded-xl cursor-pointer
          transition-all duration-150
          ${isSelected ? 'bg-brand-500/15 border border-brand-500/30' : 'glass-hover'}
        `}
        onDoubleClick={handleDoubleClick}
        onClick={() => toggleSelect(item.item.id)}
      >
        {/* Icon */}
        {isFolder ? (
          <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-brand-500/10">
            <Folder className="w-5 h-5 text-brand-400" />
          </div>
        ) : (
          <FileIcon mimeType={(item.item as FileItem).mimeType} />
        )}

        {/* Name */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{item.item.name}</p>
          <p className="text-xs text-white/30">
            {isFolder
              ? `${(item.item as FolderItem).fileCount ?? 0} files`
              : (item.item as FileItem).size}
          </p>
        </div>

        {/* Date */}
        <p className="text-xs text-white/30 hidden md:block shrink-0">
          {timeAgo(item.item.updatedAt)}
        </p>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          {!isFolder && (
            <button
              id={`download-${item.item.id}`}
              onClick={(e) => { e.stopPropagation(); handleDownload(); }}
              className="btn-icon"
              title="Download"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            id={`rename-${item.item.id}`}
            onClick={(e) => { e.stopPropagation(); onRename(item); }}
            className="btn-icon"
            title="Rename"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button
            id={`delete-${item.item.id}`}
            onClick={(e) => { e.stopPropagation(); onDelete(item); }}
            className="btn-icon text-red-400/60 hover:text-red-400 hover:bg-red-500/10"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Grid mode
  return (
    <div
      id={`item-${item.item.id}`}
      className={`
        group relative flex flex-col gap-3 p-4 rounded-2xl cursor-pointer
        transition-all duration-150
        ${isSelected ? 'bg-brand-500/15 border border-brand-500/30' : 'glass-hover'}
      `}
      onDoubleClick={handleDoubleClick}
      onClick={() => toggleSelect(item.item.id)}
    >
      {/* Icon */}
      <div className="flex items-center justify-between">
        {isFolder ? (
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-brand-500/10">
            <Folder className="w-6 h-6 text-brand-400" />
          </div>
        ) : (
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center">
            <FileIcon mimeType={(item.item as FileItem).mimeType} />
          </div>
        )}

        {/* Hover actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {!isFolder && (
            <button
              id={`download-grid-${item.item.id}`}
              onClick={(e) => { e.stopPropagation(); handleDownload(); }}
              className="btn-icon w-7 h-7"
              title="Download"
            >
              <Download className="w-3 h-3" />
            </button>
          )}
          <button
            id={`rename-grid-${item.item.id}`}
            onClick={(e) => { e.stopPropagation(); onRename(item); }}
            className="btn-icon w-7 h-7"
            title="Rename"
          >
            <Pencil className="w-3 h-3" />
          </button>
          <button
            id={`delete-grid-${item.item.id}`}
            onClick={(e) => { e.stopPropagation(); onDelete(item); }}
            className="btn-icon w-7 h-7 text-red-400/60 hover:text-red-400 hover:bg-red-500/10"
            title="Delete"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Name & meta */}
      <div className="min-w-0">
        <p className="text-sm font-medium text-white truncate" title={item.item.name}>
          {truncate(item.item.name, 28)}
        </p>
        <p className="text-xs text-white/30 mt-0.5">
          {isFolder
            ? `${(item.item as FolderItem).fileCount ?? 0} items`
            : (item.item as FileItem).size
          }
        </p>
      </div>
    </div>
  );
}
