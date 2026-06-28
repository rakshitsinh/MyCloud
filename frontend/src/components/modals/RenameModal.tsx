import React, { useState } from 'react';
import { X, Pencil } from 'lucide-react';
import { filesService } from '../../services/files.service';
import { foldersService } from '../../services/folders.service';
import { useDrive } from '../../context/DriveContext';
import type { DriveItem } from '../../types';

interface RenameModalProps {
  item: DriveItem;
  onClose: () => void;
}

export function RenameModal({ item, onClose }: RenameModalProps) {
  const { refresh } = useDrive();
  const [name, setName] = useState(item.item.name);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Name is required'); return; }
    if (name.trim() === item.item.name) { onClose(); return; }

    setIsLoading(true);
    setError('');
    try {
      if (item.type === 'file') {
        await filesService.rename(item.item.id, name.trim());
      } else {
        await foldersService.rename(item.item.id, name.trim());
      }
      await refresh();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? 'Rename failed';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-2xl w-full max-w-md p-6 shadow-glass animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-semibold text-lg flex items-center gap-2">
            <Pencil className="w-5 h-5 text-brand-400" />
            Rename {item.type === 'file' ? 'File' : 'Folder'}
          </h2>
          <button id="close-rename-modal" onClick={onClose} className="btn-icon">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              id="rename-input"
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              placeholder="New name"
              autoFocus
              className="input-field"
              maxLength={255}
              onFocus={(e) => {
                // Select text up to extension dot
                if (item.type === 'file') {
                  const dotIdx = e.target.value.lastIndexOf('.');
                  e.target.setSelectionRange(0, dotIdx > 0 ? dotIdx : e.target.value.length);
                } else {
                  e.target.select();
                }
              }}
            />
            {error && <p className="mt-1.5 text-red-400 text-sm">{error}</p>}
          </div>

          <div className="flex gap-3 justify-end pt-1">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button
              id="rename-submit"
              type="submit"
              disabled={isLoading || !name.trim()}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Saving…' : 'Rename'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
