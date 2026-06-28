import React, { useCallback } from 'react';
import { Loader2, FolderOpen } from 'lucide-react';
import { FileCard } from './FileCard';
import { useDrive } from '../context/DriveContext';
import type { DriveItem } from '../types';

interface FileGridProps {
  onRename: (item: DriveItem) => void;
  onDelete: (item: DriveItem) => void;
}

export function FileGrid({ onRename, onDelete }: FileGridProps) {
  const { files, folders, isLoading, viewMode, uploadFiles } = useDrive();

  // Build combined list: folders first, then files
  const items: DriveItem[] = [
    ...folders.map((f) => ({ type: 'folder' as const, item: f })),
    ...files.map((f) => ({ type: 'file' as const, item: f })),
  ];

  // ─── Global drag-and-drop onto the grid area ──────────────────────────────
  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  }, []);

  const onDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer.files.length > 0) {
        await uploadFiles(Array.from(e.dataTransfer.files));
      }
    },
    [uploadFiles]
  );

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
          <p className="text-white/40 text-sm">Loading…</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div
        className="flex-1 flex flex-col items-center justify-center gap-4 py-20"
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center">
          <FolderOpen className="w-10 h-10 text-white/20" />
        </div>
        <div className="text-center">
          <p className="text-white/40 font-medium">This folder is empty</p>
          <p className="text-white/20 text-sm mt-1">Drag & drop files here or use the Upload button</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex-1 overflow-y-auto"
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 p-1">
          {items.map((item) => (
            <FileCard
              key={`${item.type}-${item.item.id}`}
              item={item}
              viewMode="grid"
              onRename={onRename}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-1 p-1">
          {/* List header */}
          <div className="flex items-center gap-4 px-4 py-2 text-xs font-medium text-white/30 uppercase tracking-wider">
            <div className="w-10 shrink-0" />
            <div className="flex-1">Name</div>
            <div className="hidden md:block w-24 text-right">Size / Items</div>
            <div className="hidden md:block w-24 text-right">Modified</div>
            <div className="w-24 shrink-0" />
          </div>
          {items.map((item) => (
            <FileCard
              key={`${item.type}-${item.item.id}`}
              item={item}
              viewMode="list"
              onRename={onRename}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
