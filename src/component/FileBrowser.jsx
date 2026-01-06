// components/FileBrowser.jsx
import React, { useMemo, useCallback, useState, useRef, useEffect, memo } from 'react';
import { useDrive } from '../DriveContext.jsx';
import { FileGridItem } from './FileGridItem';
import { FileListItem } from './FileListItem';
import { EmptyState } from './EmptyState';
import { DragDropUpload } from './DragDropUpload';

export const FileBrowser = memo(() => {
  const { 
    filteredFiles, 
    view,  
    selectedItems, 
    toggleItemSelected, 
    navigateToFolder, 
    setContextMenu, 
    toggleStar,
    setPreviewFile,
    isLoading,
    error,
    activeTab
  } = useDrive();

  // Optimizing selection lookup: O(1) vs O(N)
  const selectedSet = useMemo(() => new Set(selectedItems), [selectedItems]);
  const isTrashed = activeTab === 'trash';

  const handleContext = useCallback((e, id) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY, fileId: id });
  }, [setContextMenu]);

  const handleFileClick = useCallback((file) => {
    if (file.type === 'folder') {
      navigateToFolder(file);
    } else {
      setPreviewFile(file);
    }
  }, [navigateToFolder, setPreviewFile]);

  const handleSelect = useCallback((id) => {
    toggleItemSelected(id);
  }, [toggleItemSelected]);

  const handleToggleStar = useCallback((e, id) => {
    e.stopPropagation();
    toggleStar(id);
  }, [toggleStar]);

  // Pagination / Infinite Scroll Logic
  const [visibleCount, setVisibleCount] = useState(50);
  const [prevFiles, setPrevFiles] = useState(filteredFiles);
  const loadMoreRef = useRef(null);

  // Reset pagination when filtered files change (render-time check)
  if (filteredFiles !== prevFiles) {
    setPrevFiles(filteredFiles);
    setVisibleCount(50);
  }

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) => prev + 50);
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    const currentRef = loadMoreRef.current;
    if (currentRef) {
      observer.observe(currentRef);
    }

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [filteredFiles]); // Re-attach if list completely changes to ensure ref is valid

  const visibleItems = useMemo(() => filteredFiles.slice(0, visibleCount), [filteredFiles, visibleCount]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Drive</h3>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (filteredFiles.length === 0) {
    return (
      <>
        <EmptyState />
        <DragDropUpload />
      </>
    );
  }

  return (
    <>
      <div 
        className="flex-1 overflow-auto p-6"
        onDragOver={(e) => e.preventDefault()}
      >
        {view === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {visibleItems.map(file => (
              <FileGridItem
                key={file.id}
                file={file}
                selected={selectedSet.has(file.id)}
                onSelect={handleSelect}
                onNavigate={handleFileClick}
                onContextMenu={handleContext}
                onToggleStar={handleToggleStar}
                isTrashed={isTrashed}
              />
            ))}
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left font-semibold text-gray-600 px-4 py-2">Name</th>
                <th className="text-left font-semibold text-gray-600 px-4 py-2">Size</th>
                <th className="text-left font-semibold text-gray-600 px-4 py-2">Last Modified</th>
                <th className="w-20"></th>
              </tr>
            </thead>
            <tbody>
              {visibleItems.map(file => (
                <FileListItem
                  key={file.id}
                  file={file}
                  selected={selectedSet.has(file.id)}
                  onSelect={handleSelect}
                  onNavigate={handleFileClick}
                  onContextMenu={handleContext}
                  onToggleStar={handleToggleStar}
                  isTrashed={isTrashed}
                />
              ))}
            </tbody>
          </table>
        )}

        {/* Load More Sentinel */}
        {visibleCount < filteredFiles.length && (
          <div ref={loadMoreRef} className="py-4 flex justify-center w-full">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
          </div>
        )}
      </div>
      <DragDropUpload />
    </>
  );
});

FileBrowser.displayName = 'FileBrowser';
