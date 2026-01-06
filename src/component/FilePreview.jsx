// components/FilePreview.jsx
import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { X, Download, Star, Trash2, Share2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDrive } from '../DriveContext.jsx';


export const FilePreview = ({ file, onClose }) => {
  const { toggleStar, moveToTrash, files, folders, activeTab, restoreFromTrash } = useDrive();
  const [isLoading, setIsLoading] = useState(true);
  const [animateIn, setAnimateIn] = useState(false);
  const isTrashed = activeTab === 'trash';
  
  // Get the latest file data from context state using useMemo
  const currentFile = useMemo(() => {
    const latestFile = [...files, ...folders].find(f => f.id === file.id);
    return latestFile || file;
  }, [files, folders, file]);

  const handleDownload = useCallback(async () => {
    if (!currentFile?.url) return;
    
    try {
      const response = await fetch(currentFile.url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = currentFile.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
      const link = document.createElement('a');
      link.href = currentFile.url;
      link.download = currentFile.name;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    }
  }, [currentFile]);

  // Entrance animation
  useEffect(() => {
    const animationFrame = requestAnimationFrame(() => {
      setAnimateIn(true);
    });
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => {
      cancelAnimationFrame(animationFrame);
      clearTimeout(timer);
    };
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'd' || e.key === 'D') {
        handleDownload();
      } else if (e.key === 's' || e.key === 'S') {
        toggleStar(currentFile.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, handleDownload, toggleStar, currentFile.id]);


  const getPreviewType = (mimeType = '') => {
    if (!mimeType) return 'download';
    
    const mime = mimeType.toLowerCase();
    
    // Only allow inline preview for media and PDFs
    if (mime.startsWith('image/')) return 'image';
    if (mime.startsWith('video/')) return 'video';
    if (mime.startsWith('audio/')) return 'audio';
    if (mime === 'application/pdf') return 'pdf';
    
    // All other file types: download-only
    return 'download';
  };


  const renderPreviewContent = () => {
    // Graceful fallback: No URL means download-only view
    if (!currentFile?.url) {
      return (
        <div className="flex flex-col items-center justify-center h-full">
          <div className="text-center space-y-4 max-w-sm animate-fade-in">
            <div className="w-24 h-24 mx-auto bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center shadow-xl">
              <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-medium text-white mb-2">{currentFile?.name || 'Unknown File'}</h3>
              <p className="text-sm text-slate-400">
                File preview is not available
              </p>
            </div>
            <button
              onClick={handleDownload}
              disabled
              className="px-6 py-2.5 bg-slate-700 text-slate-400 rounded-lg opacity-50 cursor-not-allowed flex items-center gap-2 mx-auto transition-all text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              Download Unavailable
            </button>
          </div>
        </div>
      );
    }

    // Use extension field which contains mimeType from backend
    const mimeType = currentFile.extension || currentFile.mimeType || '';
    const previewType = getPreviewType(mimeType);
    
    // Force re-render on file updates using unique key
    const uniqueKey = `${currentFile.id}-${currentFile.updatedAt}`;

    switch (previewType) {
      case 'image':
        return (
          <div className="flex items-center justify-center h-full p-8 animate-fade-in">
            <img
              key={uniqueKey}
              src={currentFile.url}
              alt={currentFile.name}
              className="max-w-full max-h-full object-contain rounded-lg shadow-2xl transition-opacity duration-300"
              style={{ opacity: isLoading ? 0 : 1 }}
              onLoad={() => setIsLoading(false)}
              onError={(e) => {
                const container = e.target.parentElement;
                container.innerHTML = `
                  <div class="flex flex-col items-center justify-center text-center space-y-4 animate-fade-in">
                    <div class="w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center shadow-xl">
                      <svg class="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                      </svg>
                    </div>
                    <div>
                      <h3 class="text-base font-medium text-white mb-1">${currentFile.name}</h3>
                      <p class="text-sm text-slate-400">Unable to load image preview</p>
                    </div>
                    <a href="${currentFile.url}" download="${currentFile.name}"
                      class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 flex items-center gap-2 no-underline text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                      </svg>
                      <span>Download File</span>
                    </a>
                  </div>
                `;
              }}
            />
          </div>
        );

      case 'video':
        return (
          <div className="flex items-center justify-center h-full p-8 animate-fade-in">
            <video
              key={uniqueKey}
              controls
              className="max-w-full max-h-full rounded-lg shadow-2xl"
              onLoadedData={() => setIsLoading(false)}
              onError={(e) => {
                const container = e.target.parentElement;
                container.innerHTML = `
                  <div class="flex flex-col items-center justify-center text-center space-y-4 animate-fade-in">
                    <div class="w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center shadow-xl">
                      <svg class="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                      </svg>
                    </div>
                    <div>
                      <h3 class="text-base font-medium text-white mb-1">${currentFile.name}</h3>
                      <p class="text-sm text-slate-400">Unable to load video preview</p>
                    </div>
                    <a href="${currentFile.url}" download="${currentFile.name}"
                      class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 flex items-center gap-2 no-underline text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                      </svg>
                      <span>Download File</span>
                    </a>
                  </div>
                `;
              }}
            >
              <source src={currentFile.url} type={mimeType} />
              Your browser does not support video playback.
            </video>
          </div>
        );

      case 'audio':
        return (
          <div className="flex items-center justify-center h-full p-8 animate-fade-in">
            <div className="w-full max-w-2xl">
              <div className="text-center mb-12 space-y-4">
                <div className="w-24 h-24 mx-auto bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-2xl">
                  <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-white">{currentFile.name}</h3>
              </div>
              <audio
                key={uniqueKey}
                controls
                className="w-full h-12 rounded-lg shadow-lg"
                style={{ filter: 'contrast(1.1) brightness(1.1)' }}
                onLoadedData={() => setIsLoading(false)}
                onError={(e) => {
                  e.target.style.display = 'none';
                  const container = e.target.parentElement;
                  const errorDiv = document.createElement('div');
                  errorDiv.className = 'flex flex-col items-center text-center space-y-4 mt-8';
                  errorDiv.innerHTML = `
                    <p class="text-sm text-slate-400">Unable to load audio preview</p>
                    <a href="${currentFile.url}" download="${currentFile.name}"
                      class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 flex items-center gap-2 no-underline text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                      </svg>
                      <span>Download File</span>
                    </a>
                  `;
                  container.appendChild(errorDiv);
                }}
              >
                <source src={currentFile.url} type={mimeType} />
                Your browser does not support audio playback.
              </audio>
            </div>
          </div>
        );

      case 'pdf':
        return (
          <div className="h-full animate-fade-in">
            <iframe
              key={uniqueKey}
              src={currentFile.url}
              title={currentFile.name}
              className="w-full h-full border-0 rounded-lg"
              onLoad={() => setIsLoading(false)}
              onError={() => {
                console.error('PDF preview failed, falling back to download-only view');
              }}
            />
          </div>
        );

      default:
        // Download-only UI for all document types
        return (
          <div className="flex flex-col items-center justify-center h-full animate-fade-in">
            <div className="text-center space-y-6 max-w-md">
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-slate-700 to-slate-800 rounded-2xl flex items-center justify-center shadow-xl">
                <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-medium text-white mb-2">{currentFile.name}</h3>
                <p className="text-sm text-slate-400">
                  Preview not available for this file type
                </p>
              </div>
              <button
                onClick={handleDownload}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all duration-200 flex items-center gap-2 mx-auto text-sm font-medium shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                <Download className="w-4 h-4" />
                Download File
              </button>
            </div>
          </div>
        );
    }
  };


  return (
    <div 
      className={`fixed inset-0 bg-black z-50 flex flex-col transition-opacity duration-300 ${animateIn ? 'bg-opacity-95' : 'bg-opacity-0'}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-black bg-opacity-40 backdrop-blur-sm border-b border-white border-opacity-5">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <h2 className="text-base font-medium text-white truncate">{currentFile.name}</h2>
        </div>
        
        <div className="flex items-center gap-1">
          {!isTrashed && (
            <button
              onClick={() => toggleStar(currentFile.id)}
              className="p-2.5 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all duration-200 group"
              title={currentFile.starred ? "Remove from starred" : "Add to starred"}
            >
              <Star 
                className={`w-5 h-5 transition-all duration-200 ${
                  currentFile.starred 
                    ? 'fill-yellow-400 text-yellow-400' 
                    : 'text-slate-400 group-hover:text-white'
                }`} 
              />
            </button>
          )}
          
          {!isTrashed && (
            <button
              onClick={() => alert('Share functionality coming soon!')}
              className="p-2.5 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all duration-200 text-slate-400 hover:text-white group"
              title="Share"
            >
              <Share2 className="w-5 h-5" />
            </button>
          )}
          
        {!isTrashed && (
          <>
            <button
              onClick={handleDownload}
              className="p-2.5 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all duration-200 text-slate-400 hover:text-white group"
              title="Download"
            >
              <Download className="w-5 h-5" />
            </button>
          </>
        )}
          
          {isTrashed ? (
            <button
              onClick={() => {
                restoreFromTrash(currentFile.id);
                onClose();
              }}
              className="p-2.5 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all duration-200 text-slate-400 hover:text-green-400 group"
              title="Restore"
            >
              <span className="text-sm">Restore</span>
            </button>
          ) : (
            <button
              onClick={() => {
                moveToTrash(currentFile.id);
                onClose();
              }}
              className="p-2.5 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all duration-200 text-slate-400 hover:text-red-400 group"
              title="Move to trash"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
          
          <div className="w-px h-6 bg-white bg-opacity-10 mx-1" />
          
          <button
            onClick={onClose}
            className="p-2.5 hover:bg-white hover:bg-opacity-10 rounded-lg transition-all duration-200 text-slate-400 hover:text-white"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Preview Content */}
      <div className="flex-1 overflow-hidden relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-10">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-slate-600 border-t-blue-500 rounded-full animate-spin"></div>
              <p className="text-sm text-slate-400">Loading preview...</p>
            </div>
          </div>
        )}
        {renderPreviewContent()}
      </div>

      {/* Footer Info */}
      <div className="px-6 py-3 bg-black bg-opacity-40 backdrop-blur-sm border-t border-white border-opacity-5">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
              </svg>
              {currentFile.size}
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {new Date(currentFile.updatedAt || currentFile.modified).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
            <span className="flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              {currentFile.type}
            </span>
          </div>
          <div className="text-slate-500">
            Press <kbd className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs">Esc</kbd> to close
          </div>
        </div>
      </div>
    </div>
  );
};
