// components/EmptyState.jsx
import React, { memo } from 'react';
import { FolderOpen, Star, Clock, Users, Trash2, Upload } from 'lucide-react';
import { useDrive } from '../DriveContext.jsx';

export const EmptyState = memo(() => {
  const { activeTab, searchQuery, toggleModal } = useDrive();

  const getEmptyStateContent = () => {
    if (searchQuery) {
      return {
        icon: <FolderOpen className="w-24 h-24 text-gray-300" />,
        title: 'No results found',
        description: `No files or folders match "${searchQuery}"`,
        action: null
      };
    }

    switch (activeTab) {
      case 'my-drive':
        return {
          icon: <FolderOpen className="w-24 h-24 text-gray-300" />,
          title: 'Your drive is empty',
          description: 'Upload files or create a folder to get started',
          action: (
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => toggleModal('upload', true)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 font-medium"
              >
                <Upload className="w-5 h-5" />
                Upload files
              </button>
              <button
                onClick={() => toggleModal('newFolder', true)}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                New folder
              </button>
            </div>
          )
        };
      
      case 'starred':
        return {
          icon: <Star className="w-24 h-24 text-gray-300" />,
          title: 'No starred files',
          description: 'Star files to easily find them later',
          action: null
        };
      
      case 'recent':
        return {
          icon: <Clock className="w-24 h-24 text-gray-300" />,
          title: 'No recent files',
          description: 'Files you open or edit will appear here',
          action: null
        };
      
      case 'shared':
        return {
          icon: <Users className="w-24 h-24 text-gray-300" />,
          title: 'No shared files',
          description: 'Files shared with you will appear here',
          action: null
        };
      
      case 'trash':
        return {
          icon: <Trash2 className="w-24 h-24 text-gray-300" />,
          title: 'Trash is empty',
          description: 'Deleted files will appear here for 30 days',
          action: null
        };
      
      default:
        return {
          icon: <FolderOpen className="w-24 h-24 text-gray-300" />,
          title: 'This folder is empty',
          description: 'Add files or folders to organize your content',
          action: null
        };
    }
  };

  const { icon, title, description, action } = getEmptyStateContent();

  return (
    <div className="flex-1 flex items-center justify-center p-10">
      <div className="text-center max-w-md bg-white/60 backdrop-blur-sm border border-gray-200 rounded-xl p-8 shadow-sm">
        <div className="mb-6 flex justify-center">
          {icon}
        </div>
        <h3 className="text-2xl font-semibold text-gray-800 mb-2">{title}</h3>
        <p className="text-gray-600 mb-4">{description}</p>
        {action}
      </div>
    </div>
  );
});

EmptyState.displayName = 'EmptyState';
