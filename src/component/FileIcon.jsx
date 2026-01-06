import React, { useState } from 'react';
import { getFileIcon, canShowThumbnail, getThumbnailUrl } from '../utils/fileIcons';

// Size configuration - easy to modify
const SIZE_CONFIG = {
  sm: {
    container: 'w-5 h-5',
    icon: 'w-3 h-3',
  },
  md: {
    container: 'w-6 h-6',
    icon: 'w-4 h-4',
  },
  lg: {
    container: 'w-10 h-10',
    icon: 'w-6 h-6',
  },
  xl: {
    container: 'w-16 h-16',
    icon: 'w-10 h-10',
  },
};

export const FileIcon = ({ 
  file, 
  size = 'md',
  showThumbnail = true,
  className = '' 
}) => {
  const [thumbnailError, setThumbnailError] = useState(false);
  const { Icon, color, bgColor } = getFileIcon(file.name, file.type);
  const { container, icon } = SIZE_CONFIG[size] || SIZE_CONFIG.md;
  
  // Simple decision: show thumbnail if enabled AND file supports it AND URL exists AND no error
  const thumbnailUrl = showThumbnail && canShowThumbnail(file.name, file.type) 
    ? getThumbnailUrl(file) 
    : null;
  
  const shouldRenderThumbnail = thumbnailUrl && !thumbnailError;
  
  // Render thumbnail
  if (shouldRenderThumbnail) {
    return (
      <div className={`${container} rounded overflow-hidden ${className}`}>
        <img 
          src={thumbnailUrl} 
          alt={file.name}
          className="w-full h-full object-cover"
          onError={() => setThumbnailError(true)}
        />
      </div>
    );
  }
  
  // Render icon (default)
  return (
    <div className={`${container} ${bgColor} flex items-center justify-center rounded ${className}`}>
      <Icon className={`${icon} ${color}`} />
    </div>
  );
};