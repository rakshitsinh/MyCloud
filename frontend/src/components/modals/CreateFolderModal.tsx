import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { foldersService } from '../../services/folders.service';
import { useDrive } from '../../context/DriveContext';

interface CreateFolderModalProps {
  onClose: () => void;
}

export function CreateFolderModal({ onClose }: CreateFolderModalProps) {
  const { currentFolderId, refresh } = useDrive();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Folder name is required'); return; }

    setIsLoading(true);
    setError('');
    try {
      await foldersService.create(name.trim(), currentFolderId);
      await refresh();
      onClose();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })
        ?.response?.data?.message ?? 'Failed to create folder';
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
            <FolderPlus className="w-5 h-5 text-brand-400" />
            New Folder
          </h2>
          <button id="close-create-folder-modal" onClick={onClose} className="btn-icon">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              id="folder-name-input"
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              placeholder="Folder name"
              autoFocus
              className="input-field"
              maxLength={255}
            />
            {error && <p className="mt-1.5 text-red-400 text-sm">{error}</p>}
          </div>

          <div className="flex gap-3 justify-end pt-1">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button
              id="create-folder-submit"
              type="submit"
              disabled={isLoading || !name.trim()}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Creating…' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
