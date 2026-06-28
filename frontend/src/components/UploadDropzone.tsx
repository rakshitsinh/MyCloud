import React, { useCallback, useRef, useState } from 'react';
import { Upload, CloudUpload, X } from 'lucide-react';
import { useDrive } from '../context/DriveContext';

interface UploadDropzoneProps {
  onClose?: () => void;
  inline?: boolean; // if true, renders inline (no overlay)
}

export function UploadDropzone({ onClose, inline = false }: UploadDropzoneProps) {
  const { uploadFiles } = useDrive();
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0) return;
      const files = Array.from(fileList);
      onClose?.();
      await uploadFiles(files);
    },
    [uploadFiles, onClose]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const onDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);
      await handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const content = (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        relative flex flex-col items-center justify-center gap-4
        rounded-2xl border-2 border-dashed cursor-pointer
        transition-all duration-200 select-none
        ${inline ? 'p-8' : 'p-12'}
        ${isDragOver
          ? 'border-brand-400 bg-brand-500/10 scale-[1.01]'
          : 'border-white/15 hover:border-brand-500/50 hover:bg-white/[0.02]'
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
        id="dropzone-file-input"
      />

      <div
        className={`
          w-16 h-16 rounded-2xl flex items-center justify-center
          transition-all duration-200
          ${isDragOver
            ? 'bg-brand-500/30 shadow-glow'
            : 'bg-white/5'
          }
        `}
      >
        <CloudUpload
          className={`w-8 h-8 transition-colors ${isDragOver ? 'text-brand-300' : 'text-white/30'}`}
        />
      </div>

      <div className="text-center">
        <p className="text-white font-semibold mb-1">
          {isDragOver ? 'Drop files here' : 'Drag & drop files here'}
        </p>
        <p className="text-white/40 text-sm">
          or <span className="text-brand-400 font-medium">click to browse</span>
        </p>
        <p className="text-white/20 text-xs mt-2">
          Any file type · Up to 50 files at once
        </p>
      </div>
    </div>
  );

  if (inline) return content;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-2xl w-full max-w-lg p-6 shadow-glass animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-semibold text-lg flex items-center gap-2">
            <Upload className="w-5 h-5 text-brand-400" />
            Upload Files
          </h2>
          <button
            id="close-upload-modal"
            onClick={onClose}
            className="btn-icon"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {content}
      </div>
    </div>
  );
}
