// components/DragDropUpload.jsx
import React, { useState, useEffect, memo } from 'react';
import { Upload } from 'lucide-react';
import { useDrive } from '../DriveContext.jsx';

export const DragDropUpload = memo(() => {
  const [isDragging, setIsDragging] = useState(false);
  const { handleUploadFiles } = useDrive();

  useEffect(() => {
    let dragCounter = 0;

    const handleDragEnter = (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter++;
      if (e.dataTransfer.types && e.dataTransfer.types.includes('Files')) {
        setIsDragging(true);
      }
    };

    const handleDragLeave = (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter--;
      if (dragCounter === 0) {
        setIsDragging(false);
      }
    };

    const handleDragOver = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDrop = (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter = 0;
      setIsDragging(false);
      
      const files = Array.from(e.dataTransfer.files);
      if (files.length > 0) {
        handleUploadFiles(files);
      }
    };

    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('drop', handleDrop);
    };
  }, [handleUploadFiles]);

  if (!isDragging) return null;

  return (
    <div
      className="fixed inset-0 bg-blue-600/90 z-50 flex items-center justify-center backdrop-blur-sm transition-opacity duration-200"
      onDragEnter={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDrop={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) {
          handleUploadFiles(files);
        }
      }}
    >
      <div className="bg-white rounded-2xl p-12 shadow-2xl text-center max-w-md animate-in fade-in zoom-in duration-200">
        <div className="mb-6 bg-blue-50 w-32 h-32 rounded-full flex items-center justify-center mx-auto">
          <Upload className="w-16 h-16 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Drop files here</h2>
        <p className="text-gray-500">Release to upload your files immediately</p>
      </div>
    </div>
  );
});

DragDropUpload.displayName = 'DragDropUpload';
