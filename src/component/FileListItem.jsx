import React, { memo } from 'react';
import { Star, MoreVertical, Check, Folder } from 'lucide-react';
import { getFileIcon } from '../utils/fileIcons';

export const FileListItem = memo(({ 
  file, 
  selected, 
  onSelect, 
  onNavigate, 
  onContextMenu, 
  onToggleStar,
  isTrashed
}) => {
  const isFolder = file.type === 'folder';
  const { Icon, color } = getFileIcon(file.name, file.type);
  
  return (
    <tr
      onDoubleClick={() => onNavigate(file)}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey) {
          onSelect(file.id);
        } else {
          onNavigate(file);
        }
      }}
      onContextMenu={(e) => onContextMenu(e, file.id)}
      className={`group border-b border-gray-200 cursor-pointer transition-colors ${
        selected ? 'bg-blue-50' : 'hover:bg-gray-50'
      }`}
    >
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(file.id);
            }}
            className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 transition-all ${
              selected 
                ? 'bg-blue-600 text-white' 
                : 'border-2 border-gray-300 opacity-0 group-hover:opacity-100'
            }`}
          >
            {selected && <Check className="w-3 h-3" />}
          </button>
          
          {/* Icon - folders always use Folder icon, files use type-specific icon */}
          {isFolder ? (
            <Folder className="w-5 h-5 text-blue-500 flex-shrink-0" />
          ) : (
            <Icon className={`w-5 h-5 ${color} flex-shrink-0`} />
          )}
          
          <div className="flex-1 min-w-0">
            <span className="font-medium text-gray-900 truncate block">{file.name}</span>
            {file.shared && (
              <span className="text-xs text-green-600">Shared</span>
            )}
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-gray-600">
        {isFolder ? '--' : file.size}
      </td>
      <td className="px-4 py-3 text-sm text-gray-600">
        {new Date(file.updatedAt || file.createdAt).toLocaleDateString('en-US', { 
          year: 'numeric', 
          month: 'short', 
          day: 'numeric' 
        })}
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {!isTrashed && (
            <button 
              onClick={(e) => {
                e.stopPropagation();
                onToggleStar(e, file.id);
              }} 
              className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
            >
              <Star className={`w-4 h-4 ${
                file.starred 
                  ? 'fill-yellow-400 text-yellow-400' 
                  : 'text-gray-400 hover:text-yellow-400'
              }`} />
            </button>
          )}
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onContextMenu(e, file.id);
            }}
            className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <MoreVertical className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </td>
    </tr>
  );
});

FileListItem.displayName = 'FileListItem';