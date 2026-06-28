import React from 'react';
import { CheckCircle2, AlertCircle, Loader2, X, Upload } from 'lucide-react';
import { useDrive } from '../context/DriveContext';
import type { UploadTask } from '../types';

export function UploadQueue() {
  const { uploadTasks } = useDrive();

  if (uploadTasks.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 w-80 glass rounded-2xl shadow-glass overflow-hidden animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-white/[0.02]">
        <Upload className="w-4 h-4 text-brand-400" />
        <span className="text-sm font-semibold text-white">
          Uploading {uploadTasks.filter((t) => t.status === 'uploading').length > 0
            ? `${uploadTasks.filter((t) => t.status === 'uploading').length} file(s)…`
            : 'Complete'
          }
        </span>
      </div>

      {/* Task list */}
      <div className="max-h-60 overflow-y-auto">
        {uploadTasks.map((task: UploadTask) => (
          <div key={task.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-white/5 last:border-b-0">
            {/* Status icon */}
            <div className="shrink-0">
              {task.status === 'uploading' && (
                <Loader2 className="w-4 h-4 text-brand-400 animate-spin" />
              )}
              {task.status === 'done' && (
                <CheckCircle2 className="w-4 h-4 text-green-400" />
              )}
              {task.status === 'error' && (
                <AlertCircle className="w-4 h-4 text-red-400" />
              )}
            </div>

            {/* File info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white truncate" title={task.filename}>
                {task.filename}
              </p>

              {task.status === 'uploading' && (
                <div className="mt-1 h-1 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-purple-500 rounded-full transition-all duration-300"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              )}

              {task.status === 'done' && (
                <p className="text-xs text-green-400/70">Uploaded successfully</p>
              )}

              {task.status === 'error' && (
                <p className="text-xs text-red-400/70">{task.errorMessage ?? 'Upload failed'}</p>
              )}
            </div>

            {/* Percent */}
            {task.status === 'uploading' && (
              <span className="text-xs text-white/40 shrink-0">{task.progress}%</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
