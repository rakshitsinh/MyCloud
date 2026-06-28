import React, { useEffect, useState, useCallback } from 'react';
import {
  LayoutGrid, List, FolderPlus, RefreshCw, SortAsc, SortDesc,
} from 'lucide-react';
import { FolderBreadcrumb } from '../components/FolderBreadcrumb';
import { FileGrid } from '../components/FileGrid';
import { UploadDropzone } from '../components/UploadDropzone';
import { CreateFolderModal } from '../components/modals/CreateFolderModal';
import { RenameModal } from '../components/modals/RenameModal';
import { DeleteConfirmModal } from '../components/modals/DeleteConfirmModal';
import { useDrive } from '../context/DriveContext';
import type { DriveItem } from '../types';

type ModalState =
  | { type: 'none' }
  | { type: 'createFolder' }
  | { type: 'rename'; item: DriveItem }
  | { type: 'delete'; item: DriveItem }
  | { type: 'upload' };

export function Drive() {
  const {
    navigateTo,
    refresh,
    refreshStats,
    viewMode,
    setViewMode,
    sortField,
    sortOrder,
    setSortField,
    setSortOrder,
    files,
    folders,
  } = useDrive();

  const [modal, setModal] = useState<ModalState>({ type: 'none' });

  // Load root folder on mount
  useEffect(() => {
    navigateTo(null);
    refreshStats();
  }, []);

  const handleRename = useCallback((item: DriveItem) => {
    setModal({ type: 'rename', item });
  }, []);

  const handleDelete = useCallback((item: DriveItem) => {
    setModal({ type: 'delete', item });
  }, []);

  const closeModal = useCallback(() => setModal({ type: 'none' }), []);

  const totalItems = files.length + folders.length;

  return (
    <div className="flex flex-col h-full">
      {/* Top toolbar */}
      <div className="flex items-center gap-3 px-5 py-3.5 border-b border-white/5 bg-surface-100/50 backdrop-blur-sm shrink-0">
        {/* Breadcrumb */}
        <div className="flex-1 min-w-0">
          <FolderBreadcrumb />
        </div>

        {/* Item count */}
        <span className="text-xs text-white/30 shrink-0 hidden sm:block">
          {totalItems} item{totalItems !== 1 ? 's' : ''}
        </span>

        {/* Sort toggle */}
        <div className="flex items-center gap-1 shrink-0">
          <select
            id="sort-field-select"
            value={sortField}
            onChange={(e) => setSortField(e.target.value as typeof sortField)}
            className="text-xs bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-white/60 focus:outline-none focus:ring-1 focus:ring-brand-500"
          >
            <option value="name">Name</option>
            <option value="size">Size</option>
            <option value="createdAt">Created</option>
            <option value="updatedAt">Modified</option>
          </select>
          <button
            id="sort-order-toggle"
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="btn-icon"
            title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
          >
            {sortOrder === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
          </button>
        </div>

        {/* Separator */}
        <div className="w-px h-5 bg-white/10 shrink-0" />

        {/* New folder */}
        <button
          id="create-folder-btn"
          onClick={() => setModal({ type: 'createFolder' })}
          className="btn-secondary text-xs px-3 py-2 gap-1.5 shrink-0"
        >
          <FolderPlus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">New Folder</span>
        </button>

        {/* Refresh */}
        <button
          id="refresh-btn"
          onClick={() => { refresh(); refreshStats(); }}
          className="btn-icon"
          title="Refresh"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {/* View toggle */}
        <div className="flex items-center gap-0.5 bg-white/5 rounded-lg p-0.5 shrink-0">
          <button
            id="view-grid-btn"
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-brand-500 text-white' : 'text-white/40 hover:text-white'}`}
            title="Grid view"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
          <button
            id="view-list-btn"
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-brand-500 text-white' : 'text-white/40 hover:text-white'}`}
            title="List view"
          >
            <List className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-hidden flex flex-col p-4">
        <FileGrid onRename={handleRename} onDelete={handleDelete} />
      </div>

      {/* Modals */}
      {modal.type === 'createFolder' && (
        <CreateFolderModal onClose={closeModal} />
      )}
      {modal.type === 'rename' && (
        <RenameModal item={modal.item} onClose={closeModal} />
      )}
      {modal.type === 'delete' && (
        <DeleteConfirmModal item={modal.item} onClose={closeModal} />
      )}
      {modal.type === 'upload' && (
        <UploadDropzone onClose={closeModal} />
      )}
    </div>
  );
}
