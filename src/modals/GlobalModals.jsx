// components/GlobalModals.jsx
import React, { useState } from 'react';
import { useDrive } from '../DriveContext.jsx';
import { BaseModal } from './BaseModal';
import { Upload, File, X } from 'lucide-react';

const UploadModal = () => {
  const { toggleModal, handleUploadFiles, uploadProgress } = useDrive();
  const [uploadFiles, setUploadFiles] = useState([]);

  const handleFileSelect = (e) => {
    setUploadFiles(Array.from(e.target.files));
  };

  const removeFile = (index) => {
    setUploadFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  return (
    <BaseModal title="Upload Files" onClose={() => toggleModal('upload', false)}>
      <div className="space-y-4">
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
          <Upload className="w-12 h-12 mx-auto text-gray-400 mb-3" />
          <label htmlFor="file-upload" className="cursor-pointer">
            <span className="text-blue-600 hover:text-blue-700 font-medium">Choose files</span>
            <span className="text-gray-600"> or drag and drop</span>
          </label>
          <input
            id="file-upload"
            type="file"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
          <p className="text-xs text-gray-500 mt-2">Support for multiple files</p>
        </div>

        {uploadFiles.length > 0 && (
          <div className="max-h-48 overflow-y-auto space-y-2">
            {uploadFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <File className="w-4 h-4 text-gray-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{file.name}</div>
                    <div className="text-xs text-gray-500">{formatFileSize(file.size)}</div>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="p-1 hover:bg-gray-200 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {uploadProgress.isUploading && (
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-900">
              Uploading {uploadProgress.current} of {uploadProgress.total}
            </span>
            <span className="text-sm text-blue-700">
              {Math.round((uploadProgress.current / uploadProgress.total) * 100)}%
            </span>
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2 mb-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(uploadProgress.current / uploadProgress.total) * 100}%` }}
            />
          </div>
          <p className="text-xs text-blue-700 truncate">
            {uploadProgress.fileName}
          </p>
        </div>
      )}

      <div className="flex justify-end gap-2 mt-6">
        <button 
          onClick={() => toggleModal('upload', false)} 
          disabled={uploadProgress.isUploading}
          className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button 
          onClick={() => {
            if (uploadFiles.length > 0) {
              handleUploadFiles(uploadFiles);
            }
          }}
          disabled={uploadFiles.length === 0 || uploadProgress.isUploading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploadProgress.isUploading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Uploading...
            </span>
          ) : (
            `Upload ${uploadFiles.length > 0 ? `(${uploadFiles.length})` : ''}`
          )}
        </button>
      </div>
    </BaseModal>
  );
};

const NewFolderModal = () => {
  const { toggleModal, handleCreateFolder, uploadProgress } = useDrive();
  const [folderName, setFolderName] = useState('');

  return (
    <BaseModal 
      title="New Folder" 
      onClose={() => toggleModal('newFolder', false)}
      footer={
        <>
          <button 
            onClick={() => toggleModal('newFolder', false)} 
            disabled={uploadProgress.isUploading}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button 
            onClick={() => handleCreateFolder(folderName)}
            disabled={!folderName.trim() || uploadProgress.isUploading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {uploadProgress.isUploading ? (
              <>
                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Creating...
              </>
            ) : (
              'Create'
            )}
          </button>
        </>
      }
    >
      <input 
        autoFocus
        type="text" 
        value={folderName} 
        onChange={(e) => setFolderName(e.target.value)}
        placeholder="Folder name"
        disabled={uploadProgress.isUploading}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
        onKeyDown={(e) => e.key === 'Enter' && folderName.trim() && !uploadProgress.isUploading && handleCreateFolder(folderName)}
      />
    </BaseModal>
  );
};

const RenameModal = () => {
  const { toggleModal, handleRename, renamingId, files } = useDrive();
  const file = files.find(f => f.id === renamingId);
  const [renameValue, setRenameValue] = useState(file ? file.name : '');

  return (
    <BaseModal 
      title="Rename" 
      onClose={() => toggleModal('rename', false)}
      footer={
        <>
          <button onClick={() => toggleModal('rename', false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
          <button 
            onClick={() => handleRename(renamingId, renameValue)}
            disabled={!renameValue.trim()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Rename
          </button>
        </>
      }
    >
      <input 
        autoFocus
        type="text" 
        value={renameValue} 
        onChange={(e) => setRenameValue(e.target.value)}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        onKeyDown={(e) => e.key === 'Enter' && renameValue.trim() && handleRename(renamingId, renameValue)}
      />
    </BaseModal>
  );
};

export const GlobalModals = () => {
  const { modals } = useDrive();
  
  if (modals.upload) return <UploadModal />;
  if (modals.newFolder) return <NewFolderModal />;
  if (modals.rename) return <RenameModal />;

  return null;
};