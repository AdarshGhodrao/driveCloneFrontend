// components/BulkActions.jsx
import React, { memo } from 'react';
import { Download, Trash2, Star, Share2, X, RotateCcw } from 'lucide-react';
import { useDrive } from '../DriveContext.jsx';

export const BulkActions = memo(() => {
  const { selectedItems, setSelectedItems, toggleStar, moveToTrash, restoreFromTrash, permanentDelete, activeTab, files, folders } = useDrive();
  const isTrashed = activeTab === 'trash';

  if (selectedItems.length === 0) return null;

  const handleBulkStar = () => {
    selectedItems.forEach(id => toggleStar(id));
  };

  const handleBulkRestore = () => {
    if (confirm(`Restore ${selectedItems.length} item(s)?`)) {
      selectedItems.forEach(id => restoreFromTrash(id));
      setSelectedItems([]);
    }
  };

  const handleBulkDelete = () => {
    if (isTrashed) {
      if (confirm(`Permanently delete ${selectedItems.length} item(s)?`)) {
        selectedItems.forEach(id => permanentDelete(id));
        setSelectedItems([]);
      }
    } else {
      if (confirm(`Move ${selectedItems.length} item(s) to trash?`)) {
        selectedItems.forEach(id => moveToTrash(id));
        setSelectedItems([]);
      }
    }
  };

  const handleBulkDownload = () => {
    // Check if only files are selected (no folders)
    const selectedFiles = [...files, ...folders].filter(f => selectedItems.includes(f.id) && f.type !== 'folder');
    
    if (selectedFiles.length === 0) {
      alert('Cannot download folders');
      return;
    }
    
    alert(`Downloading ${selectedFiles.length} file(s)...`);
    // In a real app, create a zip file and download
  };

  const handleClearSelection = () => {
    setSelectedItems([]);
  };

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-white shadow-2xl rounded-full px-6 py-3 flex items-center gap-4 border border-gray-200 z-30 animate-slide-up">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700">
          {selectedItems.length} selected
        </span>
        <button
          onClick={handleClearSelection}
          className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          title="Clear selection"
        >
          <X className="w-4 h-4 text-gray-600" />
        </button>
      </div>

      <div className="h-6 w-px bg-gray-300" />

      <div className="flex items-center gap-2">
        {!isTrashed && (
          <>
            <button
              onClick={handleBulkDownload}
              className="p-2 hover:bg-blue-50 rounded-lg transition-colors group"
              title="Download selected"
            >
              <Download className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
            </button>
            <button
              onClick={handleBulkStar}
              className="p-2 hover:bg-yellow-50 rounded-lg transition-colors group"
              title="Star selected"
            >
              <Star className="w-5 h-5 text-gray-600 group-hover:text-yellow-500" />
            </button>
            <button
              onClick={() => alert('Share functionality coming soon!')}
              className="p-2 hover:bg-green-50 rounded-lg transition-colors group"
              title="Share selected"
            >
              <Share2 className="w-5 h-5 text-gray-600 group-hover:text-green-600" />
            </button>
          </>
        )}
        
        {isTrashed ? (
          <>
            <button
              onClick={handleBulkRestore}
              className="p-2 hover:bg-green-50 rounded-lg transition-colors group"
              title="Restore selected"
            >
              <RotateCcw className="w-5 h-5 text-gray-600 group-hover:text-green-600" />
            </button>
            <button
              onClick={handleBulkDelete}
              className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
              title="Permanently delete selected"
            >
              <Trash2 className="w-5 h-5 text-gray-600 group-hover:text-red-600" />
            </button>
          </>
        ) : (
          <button
            onClick={handleBulkDelete}
            className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
            title="Move selected to trash"
          >
            <Trash2 className="w-5 h-5 text-gray-600 group-hover:text-red-600" />
          </button>
        )}
      </div>
    </div>
  );
});

BulkActions.displayName = 'BulkActions';
