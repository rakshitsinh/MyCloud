import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { UploadQueue } from '../components/UploadQueue';
import { UploadDropzone } from '../components/UploadDropzone';
import { DriveProvider } from '../context/DriveContext';

interface AppLayoutProps {
  children: React.ReactNode;
}

function AppLayoutInner({ children }: AppLayoutProps) {
  const [showUploadModal, setShowUploadModal] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      {/* Sidebar */}
      <Sidebar onUploadClick={() => setShowUploadModal(true)} />

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {children}
      </main>

      {/* Upload modal */}
      {showUploadModal && (
        <UploadDropzone onClose={() => setShowUploadModal(false)} />
      )}

      {/* Upload progress queue */}
      <UploadQueue />
    </div>
  );
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <DriveProvider>
      <AppLayoutInner>{children}</AppLayoutInner>
    </DriveProvider>
  );
}
