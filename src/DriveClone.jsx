import React, { useState } from 'react';
import { DriveProvider, useDrive } from './DriveContext.jsx';
import { ToastProvider } from './component/Toast';
import { Sidebar } from './component/Sidebar';
import { Header } from './component/Header';
import { Breadcrumbs } from './component/Breadcrumbs';
import { FileBrowser } from './component/FileBrowser';
import { Toolbar } from './component/Toolbar';
import { GlobalModals } from './modals/GlobalModals';
import { ContextMenu } from './component/ContextMenu';
import { FilePreview } from './component/FilePreview';
import { BulkActions } from './component/BulkActions';
import { useKeyboardShortcuts, KeyboardShortcutsHelp } from './component/KeyboardShortcuts';
import { Keyboard } from 'lucide-react';

const DriveAppContent = () => {
  const { contextMenu, setContextMenu, previewFile, setPreviewFile } = useDrive();
  const [showShortcuts, setShowShortcuts] = useState(false);
  
  // Enable keyboard shortcuts
  useKeyboardShortcuts();

  return (
    <div className="h-screen flex flex-col bg-white" onClick={() => setContextMenu(null)}>
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col overflow-hidden bg-gray-50">
          <Toolbar />
          <Breadcrumbs />
          <FileBrowser />
        </main>
      </div>

      {/* Keyboard shortcuts help button */}
      <button
        onClick={() => setShowShortcuts(true)}
        className="fixed bottom-6 right-6 p-3 bg-gray-800 text-white rounded-full shadow-lg hover:bg-gray-700 hover:scale-110 transition-all z-20"
        title="Keyboard shortcuts"
      >
        <Keyboard className="w-5 h-5" />
      </button>

      {/* Absolute Positioned Elements */}
      <GlobalModals />
      {contextMenu && <ContextMenu />}
      {previewFile && <FilePreview file={previewFile} onClose={() => setPreviewFile(null)} />}
      {showShortcuts && <KeyboardShortcutsHelp onClose={() => setShowShortcuts(false)} />}
      <BulkActions />
    </div>
  );
};

export default function DriveClone() {
  return (
    <ToastProvider>
      <DriveProvider>
        <DriveAppContent />
      </DriveProvider>
    </ToastProvider>
  );
}