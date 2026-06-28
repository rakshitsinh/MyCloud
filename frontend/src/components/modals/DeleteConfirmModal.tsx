import React, { useState } from 'react';
import { X, Trash2, AlertTriangle } from 'lucide-react';
import { filesService } from '../../services/files.service';
import { foldersService } from '../../services/folders.service';
import { useDrive } from '../../context/DriveContext';
import type { DriveItem } from '../../types';

interface DeleteConfirmModalProps {
  item: DriveItem;
  onClose: () => void;
}

export function DeleteConfirmModal({ item, onClose }: DeleteConfirmModalProps) {
  const { refresh, refreshStats } = useDrive();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDelete = async () => {
    setIsLoading(true);
    setError('');
    try {
      if (item.type === 'file') {
        await filesService.delete(item.item.id);
      } else {
        await foldersService.delete(item.item.id);
      }
      await Promise.all([refresh(), refreshStats()]);
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? 'Delete failed';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const isFolderWithContent =
    item.type === 'folder' &&
    (('fileCount' in item.item && (item.item.fileCount ?? 0) > 0) ||
     ('folderCount' in item.item && (item.item.folderCount ?? 0) > 0));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-2xl w-full max-w-md p-6 shadow-glass animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-lg flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-400" />
            Delete {item.type === 'file' ? 'File' : 'Folder'}
          </h2>
          <button id="close-delete-modal" onClick={onClose} className="btn-icon">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4">
          <p className="text-white/70 text-sm">
            Are you sure you want to delete{' '}
            <span className="text-white font-medium">"{item.item.name}"</span>?{' '}
            This action cannot be undone.
          </p>

          {isFolderWithContent && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-orange-500/10 border border-orange-500/20">
              <AlertTriangle className="w-4 h-4 text-orange-400 mt-0.5 shrink-0" />
              <p className="text-orange-300 text-xs">
                This folder contains files and subfolders. All contents will be permanently deleted.
              </p>
            </div>
          )}

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex gap-3 justify-end pt-1">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button
              id="delete-confirm-btn"
              onClick={handleDelete}
              disabled={isLoading}
              className="btn-danger disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
