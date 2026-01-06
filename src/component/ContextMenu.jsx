// components/ContextMenu.jsx
import React, { memo, useMemo } from 'react';
import { Edit2, Copy, Star, Trash2, Link, Download, Folder, RotateCcw } from 'lucide-react';
import { useDrive } from '../DriveContext.jsx';

export const ContextMenu = memo(() => {
  const { contextMenu, setContextMenu, files, folders, activeTab, toggleModal, setRenamingId, toggleStar, moveToTrash, restoreFromTrash, permanentDelete } = useDrive();

  // Memoize item lookup to prevent array spreading on every render
  const item = useMemo(() => {
    if (!contextMenu?.fileId) return null;
    return files.find(f => f.id === contextMenu.fileId) || folders.find(f => f.id === contextMenu.fileId);
  }, [contextMenu, files, folders]);

  if (!contextMenu || !item) return null;
  
  const isTrashed = activeTab === 'trash';

  const handleAction = (action) => {
    action();
    setContextMenu(null);
  };

  return (
    <div 
      className="fixed bg-white border shadow-lg rounded-lg py-2 z-50 w-52"
      style={{ left: contextMenu.x, top: contextMenu.y }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Non-Trash Actions */}
      {!isTrashed && (
        <>
          <button 
            onClick={() => handleAction(() => console.log('Get link for', item.id))}
            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
          >
            <Link className="w-4 h-4" /> Get link
          </button>

          <button 
            onClick={() => handleAction(() => console.log('Show file location for', item.id))}
            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
          >
            <Folder className="w-4 h-4" /> Show file location
          </button>
          
          <div className="h-px bg-gray-200 my-1" />

          <button 
            onClick={() => handleAction(() => {
              setRenamingId(item.id);
              toggleModal('rename', true);
            })}
            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
          >
            <Edit2 className="w-4 h-4" /> Rename
          </button>

          <button 
            onClick={() => handleAction(() => toggleStar(item.id))} 
            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
          >
            <Star className="w-4 h-4" /> {item.starred ? 'Unstar' : 'Star'}
          </button>

          <div className="h-px bg-gray-200 my-1" />

          <button 
            onClick={() => handleAction(() => console.log('Copy', item.id))}
            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
          >
            <Copy className="w-4 h-4" /> Copy
          </button>

          {item.type !== 'folder' && (
            <button 
              onClick={() => handleAction(() => console.log('Download', item.id))}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
            >
              <Download className="w-4 h-4" /> Download
            </button>
          )}

          <div className="h-px bg-gray-200 my-1" />

          <button 
            onClick={() => handleAction(() => moveToTrash(item.id))}
            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2 text-red-600"
          >
            <Trash2 className="w-4 h-4" /> Move to trash
          </button>
        </>
      )}

      {/* Trash-Only Actions */}
      {isTrashed && (
        <>
          <button 
            onClick={() => handleAction(() => restoreFromTrash(item.id))}
            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2 text-green-600"
          >
            <RotateCcw className="w-4 h-4" /> Restore
          </button>
          <button 
            onClick={() => handleAction(() => permanentDelete(item.id))}
            className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 flex items-center gap-2 text-red-600"
          >
            <Trash2 className="w-4 h-4" /> Delete permanently
          </button>
        </>
      )}
    </div>
  );
});

ContextMenu.displayName = 'ContextMenu';