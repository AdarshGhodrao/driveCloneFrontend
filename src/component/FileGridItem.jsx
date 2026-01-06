import React, { memo } from 'react';
import { Star, Check, Folder } from 'lucide-react';
import { FileIcon } from './FileIcon';

export const FileGridItem = memo(({ 
  file, 
  selected, 
  onSelect, 
  onNavigate, 
  onContextMenu, 
  onToggleStar,
  isTrashed
}) => {
  const isFolder = file.type === 'folder';
  
  return (
    <div
      onDoubleClick={() => onNavigate(file)}
      onClick={(e) => {
        if (e.ctrlKey || e.metaKey) {
          onSelect(file.id);
        } else {
          onNavigate(file);
        }
      }}
      onContextMenu={(e) => onContextMenu(e, file.id)}
      className={`group relative border rounded-xl p-4 cursor-pointer transition-all duration-200 ${
        selected 
          ? 'border-blue-500 bg-blue-50 shadow-md ring-2 ring-blue-200' 
          : 'border-gray-200 hover:border-gray-300 hover:shadow-lg hover:scale-[1.02]'
      }`}
    >
      {/* Selection Checkbox */}
      <div className="absolute top-2 left-2 z-10">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSelect(file.id);
          }}
          className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
            selected 
              ? 'bg-blue-600 text-white' 
              : 'bg-white border-2 border-gray-300 opacity-0 group-hover:opacity-100'
          }`}
        >
          {selected && <Check className="w-4 h-4" />}
        </button>
      </div>

      {/* File/Folder Icon or Thumbnail */}
      <div className="flex justify-center items-center mb-3 h-20">
        {isFolder ? (
          <Folder className="w-16 h-16 text-blue-500" strokeWidth={1.5} />
        ) : (
          <FileIcon file={file} size="lg" showThumbnail />
        )}
      </div>

      {/* Star Button */}
      {!isTrashed && (
        <div className="absolute top-2 right-2 z-10">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onToggleStar(e, file.id);
            }} 
            className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
          >
            <Star className={`w-5 h-5 transition-all ${
              file.starred 
                ? 'fill-yellow-400 text-yellow-400 scale-110 opacity-100' 
                : 'text-gray-400 hover:text-yellow-400'
            }`} />
          </button>
        </div>
      )}
      
      {/* File Name */}
      <div className="text-sm font-medium text-gray-900 truncate mb-1" title={file.name}>
        {file.name}
      </div>
      
      {/* File Details */}
      <div className="text-xs text-gray-500">
        {isFolder ? `${file.items || 0} items` : file.size}
      </div>
      
      {/* Shared Badge */}
      {file.shared && (
        <div className="absolute bottom-2 right-2">
          <div className="bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">
            Shared
          </div>
        </div>
      )}
    </div>
  );
});

FileGridItem.displayName = 'FileGridItem';